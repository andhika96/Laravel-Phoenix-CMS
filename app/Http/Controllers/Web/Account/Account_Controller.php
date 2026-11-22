<?php

namespace App\Http\Controllers\Web\Account;

use App\Http\Controllers\Controller;

use App\Http\Requests\Account\UpdateForUserAccountRequest;
use App\Http\Requests\Account\CheckDataAccountRequest;

use App\Models\Awesome_Admin\Roles;
use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Account_Information;

use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;

use Illuminate\Support\Str;
use Illuminate\Support\Helper;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

class Account_Controller extends Controller
{
	public function index()
	{
		$getListRoles = Roles::get();
		$getDetailUser = Account::find(auth()->user()->id);
		$getDetailUserInformation = Account_Information::where('user_id', $getDetailUser->id)->first();

		return view('account.account', ['data' => $getDetailUser, 'data_information' => $getDetailUserInformation]);
	}

	public function general()
	{
		$getListRoles = Roles::get();
		$getDetailUser = Account::find(auth()->user()->id);
		$getDetailUserInformation = Account_Information::where('user_id', $getDetailUser->id)->first();

		return view('account.account', ['data' => $getDetailUser, 'data_information' => $getDetailUserInformation]);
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

	public function update(UpdateForUserAccountRequest $request)
	{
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
			elseif ($request->input('submitType') == 'password')
			{
				if ($request->input('password') != '')
				{
					$update_data['password'] ??= Hash::make($request->input('password'));
				}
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
