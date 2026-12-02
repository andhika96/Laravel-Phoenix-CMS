<?php

namespace App\Http\Requests\Account;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

class UpdateForUserAccountRequest extends FormRequest
{
	/**
	 * Determine if the user is authorized to make this request.
	 */
	public function authorize(): bool
	{
		return true;
	}

	/**
	 * Get the validation rules that apply to the request.
	 *
	 * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
	 */
	public function rules(): array
	{		
		$output = [];

		if ($this->input('submitType') == 'general')
		{
			$output = 
			[
				'fullname' => 'required|string|max:255',
				// 'username' => 
				// [
				// 	'required',
				// 	'string',
				// 	'max:255',
				// 	Rule::unique('accounts')->ignore($user->id),
				// ],
				// 'email' => 
				// [
				// 	'required',
				// 	'string',
				// 	'email',
				// 	'max:255',
				// 	Rule::unique('accounts')->ignore($user->id),
				// ]
			];
		}
		elseif ($this->input('submitType') == 'password')
		{
			$output = 
			[
				'current_password' => 'required|string|max:255',
				'password' => 'required|string|min:6|max:255|confirmed',
				'logout_all_devices' => 'sometimes|boolean',
			];
		}

		return $output;
	}

	protected function failedValidation(Validator $validator)
	{
		if ($this->input('submitType') === 'password' && ! $this->wantsJson())
		{
			parent::failedValidation($validator);
		}

		throw new HttpResponseException(response()->json(['status' => 'failed', 'message' => $validator->errors()], 422));
	}

	protected function getRedirectUrl()
	{
		return route('cms.core.account', ['tab' => 'password']);
	}
}
