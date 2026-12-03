<?php

namespace App\Http\Controllers\Web\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginAccountRequest;
use App\Http\Requests\Auth\SignupAccountRequest;
use App\Http\Requests\Auth\RecoveryAccountPasswordRequest;

use App\Mail\ForgotPasswordMail;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Account_Status;
use App\Models\Awesome_Admin\Account_Information;
use App\Services\Account\AccountDeviceSessions;
use App\Services\Account\LoginDeviceLimit;
use App\Services\Account\TwoFactorAuthentication;
use App\Services\Account\TwoFactorLoginChallenge;
use App\Support\CkfinderSessionBridge;

use Illuminate\Auth\Events\Lockout;
use Illuminate\Validation\ValidationException;

use Illuminate\View\View;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

use Illuminate\Support\Str;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\RateLimiter;

use Laravel\Socialite\Facades\Socialite;
use Lunaweb\RecaptchaV3\Facades\RecaptchaV3;

use Mailjet\LaravelMailjet\Facades\Mailjet;
use Mailjet\Resources;

use Carbon\Carbon;

class Auth_Controller extends Controller
{
	private const PENDING_DEVICE_LOGIN = 'account.pending_device_login';
	private const PENDING_TWO_FACTOR = 'account.pending_two_factor';

	public function __construct(
		private TwoFactorAuthentication $twoFactor,
		private TwoFactorLoginChallenge $twoFactorChallenge,
	)
	{
		// We manually set timezone to Asia Jakarta, Indonesia
		date_default_timezone_set('Asia/Jakarta');
	}

	public function login(Request $request)
	{
		if (Auth::check())
		{
			return redirect()->intended('/dashboard');
		}

		$this->forgetDeviceLogin($request);
		$this->forgetTwoFactorLogin($request);

		if (url()->previous() !== url()->current())
		{
			$urlPrevious 		= url()->previous();
			$explodeUrlPrevious = explode('/', $urlPrevious);
			$getFourthPathUrl 	= isset($explodeUrlPrevious[3]) ? $explodeUrlPrevious[3] : '';
			
			if ($getFourthPathUrl == 'auth' || $getFourthPathUrl == 'awesome_admin')
			{
				session(['link' => url('dashboard')]);
			}
			else
			{
				session(['link' => url()->previous()]);
			}
		}

		$dynamicView = 'auth.'.custom_page_theme('login').'.login';

		return view($dynamicView);
	}

	public function authenticate(LoginAccountRequest $request, AccountDeviceSessions $sessions)
	{
		$this->forgetDeviceLogin($request);
		$this->forgetTwoFactorLogin($request);
		$guard = Auth::guard('web');
		if ($guard->validate($request->validated()) && ($account = $guard->getLastAttempted()) instanceof Account)
		{
			if (site_config()->enable_recaptcha_signin == 0 &&
				site_config()->recaptcha_site_key !== null &&
				site_config()->recaptcha_secret_key !== null)
			{
				$score = RecaptchaV3::verify($request->get('g-recaptcha-response'), 'login');

				if (! ($score > env('RECAPTCHAV3_DEFAULT_SCORE', 0.5)))
				{
					if (site_config()->enable_ratelimit_login == 0)
					{
						RateLimiter::clear($this->throttleKey($request));
					}
				 
					return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Failed to log in, our reCAPTCHA system detected you as a bot, please try again later or log in with another device')]);
				}
			}

			if (site_config()->enable_ratelimit_login == 0)
			{
				RateLimiter::clear($this->throttleKey($request));
			}

			if (! $account->suspended() && $this->twoFactor->enabled($account))
			{
				$id = $this->twoFactorChallenge->begin($account, 'web');
				$request->session()->regenerate(true);
				$request->session()->put(self::PENDING_TWO_FACTOR, $id);
				$destination = route('cms.core.auth.login.two-factor');
				return $request->wantsJson()
					? response()->json(['success' => false, 'status' => 'two_factor_required', 'redirect_url' => $destination])
					: redirect($destination);
			}
			return $this->finishWebLogin($request, $account, $sessions);
		}

		if (site_config()->enable_ratelimit_login == 0)
		{
			if ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) !== false)
			{			
				if ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) < 2)
				{
					$getTimeRateLimit = $this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login).' '.t('second');
				}
				elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) < 60)
				{
					$getTimeRateLimit = $this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login).' '.t('seconds');
				}
				elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) >= 60)
				{
					$getTimeRateLimit = ceil($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) / 60).' '.t('minute');
				}
				elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) >= 120)
				{
					$getTimeRateLimit = ceil($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_login) / 60).' '.t('minutes');
				}

				return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Too many attempts to login, please wait {1} to try again.', $getTimeRateLimit)]);
			}

			RateLimiter::hit($this->throttleKey($request), site_config()->time_ratelimit_global);
		}

		return response()->json(['success' => false, 'status' => 'failed', 'message' => t('The email address or password you entered is incorrect, please try again')]);
	}

	public function showTwoFactor(Request $request)
	{
		if (! $this->twoFactorChallenge->inspect($request->session()->get(self::PENDING_TWO_FACTOR), 'web'))
		{
			$this->forgetTwoFactorLogin($request);
			return redirect()->route('cms.core.auth.login');
		}

		return response()->view('auth.two-factor', ['recovery' => $request->boolean('recovery')])
			->header('Cache-Control', 'private, no-store');
	}

	public function verifyTwoFactor(Request $request, AccountDeviceSessions $sessions)
	{
		$code = $request->input('code');
		$recovery = $request->input('recovery_code');
		$verified = $this->twoFactorChallenge->verify(
			$request->session()->get(self::PENDING_TWO_FACTOR), 'web',
			is_string($code) ? $code : null,
			is_string($recovery) ? $recovery : null,
		);

		if ($verified === false)
		{
			$message = t('Enter a fresh authentication code or an unused recovery code. If you tried several times, wait five minutes.');
			return $request->wantsJson()
				? response()->json(['message' => $message], 422)
				: redirect()->route('cms.core.auth.login.two-factor', $request->filled('recovery_code') ? ['recovery' => 1] : [])
					->withErrors(['factor' => $message]);
		}

		$this->forgetTwoFactorLogin($request);
		if ($verified === null)
		{
			$destination = route('cms.core.auth.login');
			return $request->wantsJson()
				? response()->json([
					'status' => 'two_factor_expired',
					'message' => t('Your verification session expired. Please sign in again.'),
					'redirect_url' => $destination,
				], 409)
				: redirect($destination);
		}

		return $this->finishWebLogin($request, $verified['account'], $sessions, $verified);
	}

	private function finishWebLogin(Request $request, Account $account, AccountDeviceSessions $sessions, ?array $verified = null)
	{
		$result = $sessions->signInWeb(
			$request, $account,
			password: $verified === null ? $request->input('password') : null,
			proof: $verified['proof'] ?? null,
		);
		if ($result instanceof LoginDeviceLimit)
		{
			return $this->beginDeviceLogin($request, $account, $verified);
		}
		if ($result === null)
		{
			return $request->wantsJson()
				? response()->json(['success' => false, 'status' => 'failed', 'message' => t('Please sign in again.')])
				: redirect()->route('cms.core.auth.login');
		}

		$this->storeRecentTwoFactor($request, $verified);
		$this->setCkfinderRole($request);
		$destination = session('link') ?? url('dashboard');

		return $request->wantsJson()
			? response()->json(['success' => true, 'status' => 'success', 'message' => 'Success', 'redirect_url' => $destination])
			: redirect($destination);
	}

	public function selectLoginDevices(Request $request, AccountDeviceSessions $sessions)
	{
		$pending = $this->pendingDeviceLogin($request);
		if ($pending === null)
		{
			return $this->expiredDeviceLogin($request);
		}

		$account = $pending['account'];
		$current = $account->is(Auth::guard('web')->user()) ? $sessions->webCredential($request) : null;
		$quota = $sessions->loginDeviceLimit($account, $current);

		return response()->view('auth.device-limit', compact('quota'))
			->header('Cache-Control', 'private, no-store');
	}

	public function confirmLoginDevices(Request $request, AccountDeviceSessions $sessions)
	{
		$pending = $this->pendingDeviceLogin($request);
		if ($pending === null)
		{
			return $this->expiredDeviceLogin($request);
		}

		$validated = $request->validate(LoginDeviceLimit::SELECTION_RULES);
		$result = $sessions->signInWeb($request, $pending['account'], $validated['device_ids'] ?? [], proof: $pending['proof']);
		if ($result instanceof LoginDeviceLimit)
		{
			return redirect()->route('cms.core.auth.login.devices')->withErrors([
				'device_ids' => t('The selection is no longer valid. Review the active sessions and try again.'),
			]);
		}
		if ($result === null)
		{
			return $this->expiredDeviceLogin($request);
		}

		$this->forgetDeviceLogin($request);
		$this->storeRecentTwoFactor($request, $pending);
		$this->setCkfinderRole($request);

		return redirect()->route('cms.core.dashboard')->with('device_login_success', $result > 0
			? t('The selected devices were signed out. You are now signed in.')
			: t('You are now signed in.'));
	}

	private function beginDeviceLogin(Request $request, Account $account, ?array $verified)
	{
		$key = 'device-login:'.Str::random(48);
		$expires = $verified['expires'] ?? now()->addMinutes(5)->getTimestamp();
		Cache::put($key, [
			'account' => $account->getKey(),
			'fingerprint' => $this->twoFactor->fingerprint($account),
			'proof' => $verified['proof'] ?? null,
			'expires' => $expires,
		], max(1, $expires - now()->getTimestamp()));
		$request->session()->regenerate(true);
		$request->session()->put(self::PENDING_DEVICE_LOGIN, $key);
		$destination = route('cms.core.auth.login.devices');

		return $request->wantsJson()
			? response()->json(['success' => false, 'status' => 'device_limit_reached', 'redirect_url' => $destination])
			: redirect($destination);
	}

	private function pendingDeviceLogin(Request $request): ?array
	{
		$key = $request->session()->get(self::PENDING_DEVICE_LOGIN);
		$pending = is_string($key) ? Cache::get($key) : null;
		if ($pending === null || ($pending['expires'] ?? 0) <= now()->getTimestamp())
		{
			return null;
		}

		$account = Account::find($pending['account']);

		return $account && ! $account->suspended() &&
			hash_equals($pending['fingerprint'], $this->twoFactor->fingerprint($account)) &&
			$this->twoFactor->permitsLogin($account, $pending['proof'])
				? ['account' => $account] + $pending
				: null;
	}

	private function forgetTwoFactorLogin(Request $request): void
	{
		$this->twoFactorChallenge->forget($request->session()->pull(self::PENDING_TWO_FACTOR));
	}

	private function storeRecentTwoFactor(Request $request, ?array $verified): void
	{
		$request->session()->forget(TwoFactorAuthentication::RECENT_PROOF);
		if (isset($verified['proof']))
		{
			$request->session()->put(TwoFactorAuthentication::RECENT_PROOF, [
				'fingerprint' => $verified['proof'],
				'expires' => $verified['expires'],
			]);
		}
	}

	private function forgetDeviceLogin(Request $request): void
	{
		$key = $request->session()->pull(self::PENDING_DEVICE_LOGIN);
		if (is_string($key))
		{
			Cache::forget($key);
		}
	}

	private function expiredDeviceLogin(Request $request): RedirectResponse
	{
		$this->forgetDeviceLogin($request);

		return redirect()->route('cms.core.auth.login');
	}

	private function setCkfinderRole(Request $request): void
	{
		$request->session()->put('LaraCKFinder_UserRole', Auth::guard('web')->user()->roles->first()?->name);
	}

	public function signup()
	{
		$dynamicView = 'auth.'.custom_page_theme('signup').'.signup';

		return view($dynamicView);
	}

	public function signupProcess(SignupAccountRequest $request)
	{
		DB::beginTransaction();	

		try 
		{
			$continueToSignup = 0;

			if (site_config()->enable_recaptcha_signup == 0 &&
				site_config()->recaptcha_site_key !== null &&
				site_config()->recaptcha_secret_key !== null)
			{
				$score = RecaptchaV3::verify($request->get('g-recaptcha-response'), 'signup');

				if ($score > env('RECAPTCHAV3_DEFAULT_SCORE', ''))
				{
					$continueToSignup = 0;
				}
				else
				{
					$continueToSignup = 1;

					Auth::logout();

					DB::rollBack();
					$response = response()->json(['success' => false, 'status' => 'failed', 'message' => t('Failed to signup, our reCAPTCHA system detected you as a bot, please try again later or signup with another device')]);
					// return response()->json(['success' => false, 'status' => 'failed', 'message' => 'Default Score: '.env('RECAPTCHAV3_DEFAULT_SCORE', '').' Result Score: '.$score]);			
				}
			}

			if ($continueToSignup == 0)
			{
				// Insert to account table
				$attrDataAccount = $request->input('account');

				$new_data['uuid']			??= Str::uuid();
				$new_data['username']		??= $attrDataAccount['username'];
				$new_data['fullname']		??= $attrDataAccount['fullname'];
				$new_data['email']			??= $attrDataAccount['email'];
				$new_data['password'] 		??= Hash::make($attrDataAccount['password']);
				$new_data['status'] 		??= 3;

				$createAccount = Account::create($new_data);

				if ($createAccount)
				{
					$getDetailUser = Account::find($createAccount->id);
					$getDetailUser->syncRoles(['General Member']);

					// Auto create user information
					Account_Information::create(['user_id' => $createAccount->id]);

					// Auth to auto login after signup
					Auth::login($createAccount);

					// DB Commit if data successfully saved
					DB::commit();
				}

				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'		=> true,
						'status' 		=> 'success',
						'message'		=> t('User created successfully'),
						'redirect_url' 	=> url('dashboard')
					]);
				} 
				else 
				{
					$response = redirect()
						->back()
						->with('success', t('User created successfully'));
				}
			}

			if (site_config()->enable_ratelimit_signup == 0)
			{
				if ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) !== false)
				{			
					if ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) < 2)
					{
						$getTimeRateLimit = $this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup).' '.t('second');
					}
					elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) < 60)
					{
						$getTimeRateLimit = $this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup).' '.t('seconds');
					}
					elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) >= 60)
					{
						$getTimeRateLimit = ceil($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) / 60).' '.t('minute');
					}
					elseif ($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) >= 120)
					{
						$getTimeRateLimit = ceil($this->ensureIsNotRateLimited($request, site_config()->amount_ratelimit_signup) / 60).' '.t('minutes');
					}

					return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Too many attempts to signup, please wait {1} to try again.', $getTimeRateLimit)]);
				}

				RateLimiter::hit($this->throttleKey($request), site_config()->time_ratelimit_global);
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

	public function logout(Request $request): RedirectResponse
	{
		app(CkfinderSessionBridge::class)->clear($request);

		Auth::logout();
	 
		$request->session()->invalidate();
	 
		$request->session()->regenerateToken();
	 
		return redirect('/auth');
	}

	public function logoutSSO(Request $request) 
	{
		app(CkfinderSessionBridge::class)->clear($request);

		Auth::guard()->logout();

		$request->session()->flush();

		$azureLogoutUrl = Socialite::driver('azure')->getLogoutUrl(route('login'));

		return redirect($azureLogoutUrl);
	}

	public function forgotpassword(Request $request)
	{
		if (Auth::check())
		{
			return redirect()->intended('/dashboard');
		}

		// Create duration code using carbon nestbot
		// Default duration is 5 minutes
		$createCodeDuration = Carbon::now()->addMinutes(1)->format('Y-m-d H:i:s');
		$createCodeDurationAlt = date("Y-m-d H:i:s", strtotime("5 minutes"));

		$dynamicView = 'auth.'.custom_page_theme('forgotPassword').'.forgotpassword';

		return view($dynamicView, ['durationCode' => strtotime($createCodeDuration)]);
	}

	public function forgotpasswordProcessOnlyMailjetService(Request $request)
	{
		$getDetailUser = Account::where('email', $request->input('email'))->first();

		if ($getDetailUser)
		{
			// Get random code for token reset password
			$randomCode = random_string('alnum', 22);

			// Create duration code using carbon nestbot
			// Default duration is 5 minutes
			$createCodeDuration = Carbon::now()->addMinutes(1)->format('Y-m-d H:i:s');
			$createCodeDurationAlt = date("Y-m-d H:i:s", strtotime("5 minutes"));

			$getDetailUser->fill(['recovery_code' => $randomCode, 'recovery_code_duration' => Carbon::parse($createCodeDuration)->timestamp]);

			if ($getDetailUser->save())
			{
				$mj = Mailjet::getClient();

				$body = 
				[
					'FromEmail' 	=> Config::get('services.mailjet.from_address'),
					'FromName' 		=> t('LaraPhoenix Recovery Account'),
					'Subject' 		=> t('Recovery Account'),
					'Recipients' 	=> [['Email' => $request->input('email')]],
					// 'Text-part' => "Testing email from Pohon Uang 2",
					'HTML-part' => 'Click the link below to reset your password, and your password will expire in 1 minutes, after 1 minutes you will not be able to access the link <br/><br/> '.url('auth/recoveryaccount?code='.$randomCode),
				];

				$response = $mj->post(Resources::$Email, ['body' => $body]);

				if ($response->success())
				{
					// return response()->json(['success' => true, 'status' => 'success', 'message' => $response->getData()]);
					return response()->json(['success' => true, 'status' => 'success', 'message' => t('The password reset link has been sent to your email, please check your inbox or email spam folder')]);
				} 
				else 
				{
					return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Failed to send')]);
				}

				// return response()->json(['success' => true, 'status' => 'success', 'message' => t('The password reset link has been sent to your email, please check your inbox or email spam folder')]);
			}
		}

		return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Email not found in any account')]);
	}

	public function forgotpasswordProcess(Request $request)
	{
		$getDetailUser = Account::where('email', $request->input('email'))->first();

		if ($getDetailUser)
		{
			// Get random code for token reset password
			$randomCode = random_string('alnum', 22);

			// Create duration code using carbon nestbot
			// Default duration is 5 minutes
			$createCodeDuration = Carbon::now()->addMinutes(5)->format('Y-m-d H:i:s');
			$createCodeDurationAlt = date("Y-m-d H:i:s", strtotime("5 minutes"));

			$getDetailUser->fill(['recovery_code' => $randomCode, 'recovery_code_duration' => Carbon::parse($createCodeDuration)->timestamp]);

			if ($getDetailUser->save())
			{
				$mailer = Mail::build(
				[
					'transport' 	=> 'smtp',
					'host' 			=> smtp_service()->smtp_host,
					'port' 			=> smtp_service()->smtp_port,
					'encryption' 	=> smtp_service()->smtp_encryption,
					'username' 		=> smtp_service()->smtp_username,
					'password' 		=> smtp_service()->smtp_password,
					'timeout' 		=> 5
				]);

				try
				{
					$mailData = 
					[
						'subject'		=> t('Recovery Account'),
						'link_button'	=> url('auth/recoveryaccount?code='.$randomCode)
					];

		 			$mailer->alwaysFrom(smtp_service()->smtp_sender_address, smtp_service()->smtp_sender_name);
					$mailer->to($request->input('email'))->send(new ForgotPasswordMail($mailData));

					if ($request->wantsJson()) 
					{
						$response = response()->json(
						[
							'success'		=> true,
							'status' 		=> 'success',
							'message'		=> t('The password reset link has been sent to your email, please check your inbox or email spam folder'),
						]);
					} 
					else 
					{
						$response = redirect()
							->back()
							->with('success', t('The password reset link has been sent to your email, please check your inbox or email spam folder'));
					}
				}
				catch (Exception $e) 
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

				/*
				if ($response->success())
				{
					// return response()->json(['success' => true, 'status' => 'success', 'message' => $response->getData()]);
					return response()->json(['success' => true, 'status' => 'success', 'message' => t('The password reset link has been sent to your email, please check your inbox or email spam folder')]);
				} 
				else 
				{
					return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Failed to send')]);
				}
				*/

				// return response()->json(['success' => true, 'status' => 'success', 'message' => t('The password reset link has been sent to your email, please check your inbox or email spam folder')]);
			}
		}

		return response()->json(['success' => false, 'status' => 'failed', 'message' => t('Email not found in any account')]);
	}

	public function resetpassword(Request $request)
	{
		if (Auth::check())
		{
			return redirect()->intended('/dashboard');
		}
		
		$getDetailUser = Account::where('recovery_code', $request->input('code'))->first();

		if ($getDetailUser)
		{
			if ($getDetailUser['recovery_code_duration'] < time())
			{
				abort(419);
			}

			$dynamicView = 'auth.'.custom_page_theme('resetPassword').'.resetpassword';

			return view($dynamicView, ['data' => $getDetailUser]);
		}

		abort(404);
	}

	public function resetpasswordProcess(RecoveryAccountPasswordRequest $request)
	{
		$getDetailUser = Account::where('recovery_code', $request->input('code'))->first();

		$update_data = [];

		if ($getDetailUser && $getDetailUser['recovery_code'] !== NULL)
		{
			try
			{
				if ($getDetailUser['recovery_code_duration'] < time())
				{
					if ($request->wantsJson()) 
					{
						$response = response()->json(
						[
							'success' 	=> false,
							'status'	=> 'failed',
							'message' 	=> t('Cannot reset password, because your link is expired, please resend code to your email')
						]);
					} 
					else 
					{
						$response = redirect()
							->back()
							->with('failed', t('Cannot reset password, because your link is expired, please resend code to your email'));
					}

					return $response;
				}

					DB::beginTransaction();

					$update_data['recovery_code']			??= NULL;
					$update_data['recovery_code_duration']	??= NULL;
					$update_data['password'] 				??= Hash::make($request->input('password'));

					$getDetailUser->fill($update_data);

					if ($getDetailUser->save())
					{
						// DB Commit if data successfully saved
						DB::commit();

						if ($request->wantsJson()) 
						{
							$response = response()->json(
							[
								'success' 	=> true,
								'status'	=> 'success',
								'message' 	=> t('Update user password successfully')
							]);
						} 
						else 
						{
							$response = redirect()
								->back()
								->with('success', t('Update user password successfully'));
						}
					}
					else
					{
						DB::rollBack();

						if ($request->wantsJson()) 
						{
							$response = response()->json(
							[
								'success' 	=> false,
								'status'	=> 'failed',
								'message' 	=> t('Cannot reset password, please contact administrator immediately')
							]);
						} 
						else 
						{
							$response = redirect()
								->back()
								->with('failed', t('Cannot reset password, please contact administrator immediately'));
						}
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
		else
		{
			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'		=> false,
					'status' 		=> 'failed',
					'message'		=> t('Recovery code not found')
				]);
			} 
			else 
			{
				$response = redirect()
					->back()
					->with('false', t('Recovery code not found'));
			}

			return $response;
		}
	}

	public function checkUserData(Request $request)
	{
		if ($request->input('checkType') !== '')
		{
			$checkType = 
			[
				'email'		=> 'Email',
				'username'  => 'Username'
			];

			try
			{
				if ($request->input('checkType') == 'email')
				{
					$rules = 
					[
						'email' => ['required', 'regex:/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/']
					];

					$validator = Validator::make($request->all(), $rules);

					if ($validator->fails()) 
					{
						if ($request->wantsJson()) 
						{
							$response = response()->json(
							[
								'success'	=> false,
								'status' 	=> 'failed',
								'message'	=> t('{1} not available', $checkType[$request->input('checkType')])
							]);
						} 
						else 
						{
							$response = redirect()
								->back()
								->with('success', t('{1} not available', $checkType[$request->input('checkType')]));
						}

						return $response;
					}
					else
					{
						$getData = Account::where('email', $request->input('email'))->first();
					}
				}
				elseif ($request->input('checkType') == 'username')
				{
					$rules = 
					[
						'username' => ['required', 'regex:/^[a-zA-Z0-9_]+$/', 'min:6']
					];

					$validator = Validator::make($request->all(), $rules);

					if ($validator->fails()) 
					{
						if ($request->wantsJson()) 
						{
							$response = response()->json(
							[
								'success'	=> false,
								'status' 	=> 'failed',
								'message'	=> t('{1} not available', $checkType[$request->input('checkType')])
							]);
						} 
						else 
						{
							$response = redirect()
								->back()
								->with('success', t('{1} not available', $checkType[$request->input('checkType')]));
						}

						return $response;
					}
					else
					{
						$getData = Account::where('username', $request->input('username'))->first();
					}
				}

				if ($getData)
				{
					// dd($getData);

					if ($request->wantsJson()) 
					{
						$response = response()->json(
						[
							'success'	=> false,
							'status' 	=> 'failed',
							'message'	=> t('{1} not available', $checkType[$request->input('checkType')])
						]);
					} 
					else 
					{
						$response = redirect()
							->back()
							->with('success', t('{1} not available', $checkType[$request->input('checkType')]));
					}
				}
				else
				{
					if ($request->wantsJson()) 
					{
						$response = response()->json(
						[
							'success'	=> true,
							'status' 	=> 'success',
							'message'	=> t('{1} available', $checkType[$request->input('checkType')]),
							'data'		=> $getData
						]);
					} 
					else 
					{
						$response = redirect()
							->back()
							->with('success', t('{1} available', $checkType[$request->input('checkType')]));
					}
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
						'message' 	=> $th->getMessage(),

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

		return false;
	}

	/**
	 * Ensure the login request is not rate limited.
	 *
	 * @throws \Illuminate\Validation\ValidationException
	 */

	protected function ensureIsNotRateLimited($request, $amount_ratelimit)
	{
		if ( ! RateLimiter::tooManyAttempts($this->throttleKey($request), $amount_ratelimit)) 
		{
			return false;
		}

		event(new Lockout($request));

		$seconds = RateLimiter::availableIn($this->throttleKey($request));

		// throw ValidationException::withMessages(
		// [
		// 	'email' => trans('auth.throttle', 
		// 	[
		// 		'seconds' => $seconds,
		// 		'minutes' => ceil($seconds / 60),
		// 	]),
		// ]);

		return $seconds;
	}

	/**
	 * Get the rate limiting throttle key for the request.
	 */

	protected function throttleKey($request): string
	{
		// return Str::transliterate(Str::lower($request->input('email')).'|'.$request->ip());
		// return Str::transliterate(Str::lower($request->ip()));

		return Str::transliterate(Str::lower(url()->current().'|'.$request->ip()));
	}
}

?>
