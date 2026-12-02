<?php

namespace App\Http\Controllers\Web\Account;

use App\Http\Controllers\Controller;

use App\Http\Requests\Account\UpdateForUserAccountRequest;
use App\Http\Requests\Account\CheckDataAccountRequest;

use App\Models\Awesome_Admin\Roles;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Account_Information;
use App\Services\Account\AccountDeviceSessions;
use App\Services\Account\TwoFactorAuthentication;

use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Auth\AuthenticationException;

use Illuminate\Support\Str;
use Illuminate\Support\Helper;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class Account_Controller extends Controller
{
	private const TWO_FACTOR_SETUP = 'account.two_factor_setup';

	public function index(Request $request)
	{
		$tab = $request->query('tab') === 'password' ? 'password' : 'general';

		return view('account.account', $this->settingsData($request, $tab));
	}

	public function general(Request $request)
	{
		return $this->index($request);
	}

	public function devices(Request $request, AccountDeviceSessions $sessions)
	{
		$devices = [
			'devices' => $sessions->activeDevices($request->user()),
			'currentCredential' => $sessions->webCredential($request),
		];

		$response = $request->header('X-Account-Panel') === 'devices'
			? response()->view('account.devices', $devices)->header('X-Account-Panel', 'devices')
			: response()->view('account.account', $this->settingsData($request, 'devices') + $devices);

		$response->setVary('X-Account-Panel', false);

		return $response->header('Cache-Control', 'no-store');
	}

	private function settingsData(Request $request, string $tab): array
	{
		$account = $request->user();

		return [
			'settingsTab' => $tab,
			'data' => $account,
			'data_information' => $account->information()->first(),
		];
	}

	public function twoFactor(Request $request, TwoFactorAuthentication $service)
	{
		$step = $request->query('step');
		$allowed = $service->enabled($request->user()) ? ['regenerate', 'disable'] : ['password'];

		return $this->twoFactorPanel($request, $service, in_array($step, $allowed, true) ? $step : 'summary');
	}

	public function beginTwoFactor(Request $request, TwoFactorAuthentication $service)
	{
		try
		{
			$data = $request->validate(['current_password' => ['required', 'string']]);
			$setup = $service->beginSetup($request->user(), $data['current_password']);
		}
		catch (ValidationException $exception)
		{
			return $this->twoFactorPanel($request, $service, 'password', $exception->errors());
		}
		$request->session()->put(self::TWO_FACTOR_SETUP, $setup);

		return $this->twoFactorPanel($request, $service, 'scan', notice: 'Password confirmed.');
	}

	public function confirmTwoFactor(Request $request, TwoFactorAuthentication $service)
	{
		try
		{
			$data = $request->validate(['code' => ['required', 'string', 'regex:/^[0-9]{6}$/D']]);
			$codes = $service->confirmSetup($request->user(), $request->session()->get(self::TWO_FACTOR_SETUP), $data['code']);
		}
		catch (ValidationException $exception)
		{
			return $this->twoFactorPanel($request, $service, 'scan', $exception->errors());
		}
		$request->session()->forget(self::TWO_FACTOR_SETUP);
		$this->rememberTwoFactorProof($request, $service, now()->addMinutes(5)->getTimestamp());

		return $this->twoFactorPanel($request, $service, 'codes', codes: $codes, notice: 'Two-factor authentication enabled.');
	}

	public function cancelTwoFactor(Request $request, TwoFactorAuthentication $service)
	{
		$request->session()->forget(self::TWO_FACTOR_SETUP);

		return $this->twoFactorPanel($request, $service);
	}

	public function manageTwoFactor(Request $request, TwoFactorAuthentication $service, string $operation)
	{
		$recent = $request->session()->get(TwoFactorAuthentication::RECENT_PROOF);
		try
		{
			$data = $request->validate([
				'current_password' => ['required', 'string'],
				'code' => ['nullable', 'string', 'regex:/^[0-9]{6}$/D'],
				'recovery_code' => ['nullable', 'string', 'max:40'],
			]);
			$codes = $service->manage(
				$request->user(), $operation, $data['current_password'],
				$data['code'] ?? null, $data['recovery_code'] ?? null, $recent,
			);
		}
		catch (ValidationException $exception)
		{
			return $this->twoFactorPanel($request, $service, $operation, $exception->errors());
		}

		if ($operation === 'disable')
		{
			$request->session()->forget([TwoFactorAuthentication::RECENT_PROOF, self::TWO_FACTOR_SETUP]);
			return $this->twoFactorPanel($request, $service, notice: 'Two-factor authentication turned off.');
		}

		$freshFactor = isset($data['code']) || isset($data['recovery_code']);
		$this->rememberTwoFactorProof($request, $service, $freshFactor ? now()->addMinutes(5)->getTimestamp() : $recent['expires']);

		return $this->twoFactorPanel($request, $service, 'codes', codes: $codes, notice: 'Recovery codes replaced.');
	}

	private function rememberTwoFactorProof(Request $request, TwoFactorAuthentication $service, int $expires): void
	{
		$request->session()->put(TwoFactorAuthentication::RECENT_PROOF, [
			'fingerprint' => $service->fingerprint($request->user()),
			'expires' => $expires,
		]);
	}

	private function twoFactorPanel(
		Request $request,
		TwoFactorAuthentication $service,
		string $step = 'summary',
		array $errors = [],
		#[\SensitiveParameter] array $codes = [],
		?string $notice = null,
	)
	{
		$account = $request->user();
		$settings = $service->settings($account);
		$key = $step === 'scan' ? $service->setupKey($account, $request->session()->get(self::TWO_FACTOR_SETUP)) : null;
		$panel = [
			'twoFactorStep' => $step === 'scan' && $key === null ? 'summary' : $step,
			'twoFactorSettings' => $settings,
			'twoFactorErrors' => $errors,
			'twoFactorCodes' => $codes,
			'twoFactorNotice' => $notice,
			'twoFactorKey' => $key,
			'twoFactorQr' => $key === null ? null : $service->qrDataUri($account, $key),
			'twoFactorRecent' => $service->recentProofIsValid($account, $request->session()->get(TwoFactorAuthentication::RECENT_PROOF), $settings),
		];
		$status = $errors === [] ? 200 : 422;
		$response = $request->header('X-Account-Panel') === 'two-factor'
			? response()->view('account.two-factor', $panel, $status)->header('X-Account-Panel', 'two-factor')
			: response()->view('account.account', $this->settingsData($request, 'two-factor') + $panel, $status);

		$response->setVary('X-Account-Panel', false);
		return $response->header('Cache-Control', 'private, no-store')->header('Referrer-Policy', 'no-referrer');
	}

	public function logoutDevice(Request $request, AccountDeviceSessions $sessions, string $device)
	{
		if ($sessions->revokeDevice($request, $device))
		{
			return $this->finishSignOut($request, $sessions, 'device');
		}

		$message = t('The device was signed out.');

		return $request->wantsJson()
			? response()->json(['success' => true, 'status' => 'success', 'message' => $message])
			: redirect()->route('cms.core.account.devices', status: 303)->with('success', $message);
	}

	public function logoutAllDevices(Request $request, AccountDeviceSessions $sessions)
	{
		$sessions->revokeAll($request);

		return $this->finishSignOut($request, $sessions, 'all');
	}

	public function relogin(Request $request)
	{
		$reason = $request->session()->pull('account.relogin');
		if (! in_array($reason, ['password', 'all', 'device'], true))
		{
			return redirect()->route('cms.core.auth.login');
		}

		return response()->view('account.relogin', ['reason' => $reason])->header('Cache-Control', 'no-store');
	}

	public function profilePicture()
	{
		$getListRoles = Roles::get();
		$getDetailUser = Account::find(auth()->user()->id);
		$getDetailUserInformation = Account_Information::where('user_id', $getDetailUser->id)->first();

		return view('account.account_profile_picture', ['data' => $getDetailUser, 'data_information' => $getDetailUserInformation]);
	}

	/**
	 * Update the specified resource in storage.
	 */

	public function update(UpdateForUserAccountRequest $request, AccountDeviceSessions $sessions)
	{
		if ($request->input('submitType') === 'password')
		{
			return $this->updatePassword($request, $sessions);
		}

		$getDetailUser = Account::find(auth()->user()->id);
		$getDetailUserInformation = Account_Information::where('user_id', $getDetailUser->id)->first();
		
		$update_data = [];
		$update_data_information = [];

		DB::beginTransaction();	

		try 
		{
			if ($request->input('submitType') == 'general')
			{
				// $update_data['email']		??= $request->input('email');
				// $update_data['username']	??= $request->input('username');
				$update_data['fullname']	??= $request->input('fullname');

				$update_data_information['birthdate']		??= $request->input('birthdate');
				$update_data_information['gender']			??= $request->input('gender');
				$update_data_information['phone_number']	??= $request->input('phone_number');
			}
			if (count($update_data) > 0)
			{
				$getDetailUser->fill($update_data);
				$getDetailUserInformation->fill($update_data_information);

				if ($getDetailUser->save())
				{
					$getDetailUserInformation->save();

					// DB Commit if data successfully saved
					DB::commit();
				}
				else
				{
					DB::rollBack();
				}
			}

			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'	=> true,
					'status' 	=> 'success',
					'message' 	=> t('Update user successfully')
				]);
			} 
			else 
			{
				$response = redirect()
					->back()
					->with('success', t('Update user successfully'));
			}
		} 
		catch (\Throwable $th) 
		{
			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success' 	=> false,
					'status'	=> 'failed',
					'message' 	=> $th->getMessage()

				], 500);
			} 
			else 
			{
				$response = redirect()
					->back()
					->withInput()
					->with('error', $th->getMessage());
			}
		} 
		finally 
		{
			return $response;
		}
	}

	private function updatePassword(UpdateForUserAccountRequest $request, AccountDeviceSessions $sessions)
	{
		$passwordPage = ['tab' => 'password'];

		try
		{
			$sessions->changePassword($request);
		}
		catch (ValidationException $error)
		{
			return $request->wantsJson()
				? response()->json(['status' => 'failed', 'message' => $error->errors()], 422)
				: redirect()->route('cms.core.account', $passwordPage, 303)
					->withErrors($error->errors())
					->withInput($request->only('logout_all_devices'));
		}
		catch (AuthenticationException $error)
		{
			throw $error;
		}
		catch (\Throwable $error)
		{
			report($error);
			$message = t('Unable to change your password. Please try again.');

			return $request->wantsJson()
				? response()->json(['success' => false, 'status' => 'failed', 'message' => $message], 500)
				: redirect()->route('cms.core.account', $passwordPage, 303)->with('error', $message);
		}

		if ($request->boolean('logout_all_devices'))
		{
			return $this->finishSignOut($request, $sessions, 'password');
		}

		$message = t('Your password has been changed.');

		return $request->wantsJson()
			? response()->json(['success' => true, 'status' => 'success', 'message' => $message])
			: redirect()->route('cms.core.account', $passwordPage, 303)->with('success', $message);
	}

	private function finishSignOut(Request $request, AccountDeviceSessions $sessions, string $reason)
	{
		$sessions->endCurrentWeb($request);
		$request->session()->flash('account.relogin', $reason);
		$destination = route('cms.core.account.relogin');

		return $request->wantsJson()
			? response()->json([
				'success' => true,
				'status' => 'success',
				'reauthenticate' => true,
				'redirect_url' => $destination,
			])->header('Cache-Control', 'no-store')
			: redirect()->to($destination, 303)->header('Cache-Control', 'no-store');
	}

	public function updateProfilePicture(Request $request)
	{
		try
		{
			$input = $request->input('profilePicture');
			$bytes = is_string($input) && preg_match('/\Adata:image\/[a-z0-9]+;base64,/i', $input)
				? base64_decode(substr($input, strpos($input, ',') + 1), true) : false;
			$image = $bytes ? @getimagesizefromstring($bytes) : false;
			if ($image === false)
			{
				return $request->wantsJson()
					? response()->json(['success' => false, 'status' => 'failed', 'message' => t('Invalid image')], 422)
					: redirect()->back()->with('error', t('Invalid image'));
			}

			$avatar = DB::transaction(function () use ($request, $bytes, $image): string {
				$information = Account_Information::query()->where('user_id', $request->user()->getKey())->lockForUpdate()->firstOrFail();
				$disk = Storage::disk('public');
				if ($information->avatar)
				{
					$disk->delete($information->avatar);
				}

				$path = 'avatars/'.date('mY').'/date_'.date('d').'/'.random_string('md5').image_type_to_extension($image[2]);
				$disk->put($path, $bytes);
				$information->update(['avatar' => $path]);

				return $path;
			});

			return $request->wantsJson()
				? response()->json(['success' => true, 'status' => 'success', 'message' => t('Update profile photo successfully'), 'image' => $avatar])
				: redirect()->back()->with('success', t('Update profile photo successfully'));
		}
		catch (\Throwable $error)
		{
			report($error);

			return $request->wantsJson()
				? response()->json(['success' => false, 'status' => 'failed', 'message' => t('Failed to update profile photo')], 500)
				: redirect()->back()->with('error', t('Failed to update profile photo'));
		}
	}
}

?>
