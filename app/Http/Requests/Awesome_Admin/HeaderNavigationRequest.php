<?php

namespace App\Http\Requests\Awesome_Admin;

use App\Support\FrontendHeaderNavigationConfigNormalizer;
use App\Support\FrontendMenuDropdownConfigNormalizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;

class HeaderNavigationRequest extends FormRequest
{
	protected function prepareForValidation(): void
	{
		if ( ! $this->has('payload'))
		{
			return;
		}

		$payload = $this->input('payload');
		$decoded = is_string($payload) ? json_decode($payload, true) : null;

		if ( ! is_array($decoded))
		{
			throw new HttpResponseException(response()->json([
				'success' => false,
				'status' => 'failed',
				'message' => ['payload' => [__('The payload must contain a JSON object.')]],
			], 422));
		}

		$this->merge(array_intersect_key($decoded, array_flip(['is_active', 'config_json', 'dropdown_changes'])));
	}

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
		$pointerColor = ['sometimes', 'nullable', 'string', 'max:64', static function ($attribute, $value, $fail): void {
			if (FrontendHeaderNavigationConfigNormalizer::color($value, '') === '')
			{
				$fail(__('Use a HEX, RGB or HSL color, or select the matching color.'));
			}
		}];
		$spacingGroups = implode(',', array_keys(FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_SPACING));

		$rules = [
			'is_active' => 'required|boolean',
			'config_json' => 'required|array',
			'config_json.colors' => 'required|array',
			'config_json.layout' => 'required|array',
			'config_json.behavior' => 'required|array',
			'config_json.effects' => 'required|array',
			'config_json.sizing' => 'required|array',
			'dropdown_changes' => 'sometimes|array|list',
			'dropdown_changes.*' => 'array:parent_code,dropdown_type,mega_layout,config_json,version,icon_preview',
			'dropdown_changes.*.parent_code' => 'required|string|max:100|distinct:strict',
			'dropdown_changes.*.dropdown_type' => 'required|in:none,bootstrap,mega',
			'dropdown_changes.*.mega_layout' => 'required|in:columns,cards,featured,category_grid',
			'dropdown_changes.*.config_json' => 'present|array:dropdown,bootstrap,mega,units',
			'dropdown_changes.*.config_json.dropdown' => 'sometimes|array',
			'dropdown_changes.*.config_json.dropdown.show_arrow' => 'sometimes|boolean',
			'dropdown_changes.*.config_json.dropdown.margin_top' => 'sometimes|numeric',
			'dropdown_changes.*.config_json.dropdown.arrow_size' => 'sometimes|numeric',
			'dropdown_changes.*.config_json.dropdown.arrow_color' => $pointerColor,
			'dropdown_changes.*.config_json.dropdown.arrow_border_color' => $pointerColor,
			'dropdown_changes.*.config_json.dropdown.arrow_border_width' => 'sometimes|numeric',
			'dropdown_changes.*.config_json.dropdown.width' => 'sometimes|numeric',
			'dropdown_changes.*.config_json.dropdown.width_mode' => 'sometimes|in:container,full,custom',
			'dropdown_changes.*.config_json.dropdown.align' => 'sometimes|in:start,center,end',
			'dropdown_changes.*.config_json.dropdown.toggle_icon_type' => 'sometimes|nullable|in:upload_file,custom_input',
			'dropdown_changes.*.config_json.dropdown.toggle_icon_custom' => 'sometimes|nullable|string',
			'dropdown_changes.*.config_json.bootstrap' => 'sometimes|array',
			'dropdown_changes.*.config_json.bootstrap.model' => ['sometimes', 'string', Rule::in(array_keys(FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_MODELS))],
			'dropdown_changes.*.config_json.bootstrap.width' => 'sometimes|numeric',
			'dropdown_changes.*.config_json.bootstrap.align' => 'sometimes|in:start,center,end',
			'dropdown_changes.*.config_json.bootstrap.spacing' => 'sometimes|array:'.$spacingGroups,
			'dropdown_changes.*.config_json.bootstrap.spacing_link_modes' => 'sometimes|array:'.$spacingGroups,
			'dropdown_changes.*.config_json.bootstrap.spacing_link_modes.*' => ['required', 'string', Rule::in(FrontendMenuDropdownConfigNormalizer::SPACING_LINK_MODES)],
			'dropdown_changes.*.config_json.mega' => 'sometimes|array',
			'dropdown_changes.*.config_json.mega.columns' => 'sometimes|integer',
			'dropdown_changes.*.config_json.mega.max_items' => 'sometimes|integer',
			'dropdown_changes.*.config_json.mega.featured_index' => 'sometimes|integer',
			'dropdown_changes.*.config_json.mega.image_position' => 'sometimes|in:left,center,right',
			'dropdown_changes.*.config_json.mega.title_position' => 'sometimes|in:left,center,right',
			'dropdown_changes.*.config_json.mega.description_position' => 'sometimes|in:left,center,right',
			'dropdown_changes.*.config_json.mega.show_images' => 'sometimes|boolean',
			'dropdown_changes.*.config_json.mega.show_description' => 'sometimes|boolean',
			'dropdown_changes.*.config_json.units' => 'sometimes|array:margin_top,arrow_size,arrow_border_width,bootstrap_width,width',
			'dropdown_changes.*.config_json.units.*' => 'required|in:px,em,rem,pt',
			'dropdown_changes.*.version' => 'present|nullable|string|regex:/\A[a-f0-9]{64}\z/',
			'dropdown_changes.*.icon_preview' => 'sometimes|nullable|string',
			'dropdown_icons' => 'sometimes|array',
			'dropdown_icons.*' => 'required|file|mimetypes:image/png,image/jpeg|max:3000',
		];

		foreach (FrontendMenuDropdownConfigNormalizer::BOOTSTRAP_SPACING as $group => $max)
		{
			$path = 'dropdown_changes.*.config_json.bootstrap.spacing.'.$group;
			$rules[$path] = 'sometimes|array:top,right,bottom,left,unit';
			$rules[$path.'.unit'] = 'sometimes|in:px,em,rem,pt';
			foreach (FrontendMenuDropdownConfigNormalizer::SPACING_SIDES as $side)
			{
				$rules[$path.'.'.$side] = 'sometimes|nullable|numeric|between:0,'.$max;
			}
		}

		return $rules;
	}

	public function after(): array
	{
		return [function (Validator $validator): void {
			if ($validator->errors()->isNotEmpty())
			{
				return;
			}

			$changes = $this->input('dropdown_changes', []);
			foreach ($changes as $index => $change)
			{
				$icon = $change['icon_preview'] ?? null;
				if ($icon !== null && ! $this->isValidDropdownIconPreview($icon))
				{
					$validator->errors()->add('dropdown_changes.'.$index.'.icon_preview', __('Use a PNG or JPEG image up to 3,000 KB.'));
				}
			}

			foreach ($this->file('dropdown_icons', []) as $index => $file)
			{
				if (($changes[$index]['config_json']['dropdown']['toggle_icon_type'] ?? null) !== 'upload_file')
				{
					$validator->errors()->add('dropdown_icons.'.$index, __('Select Upload File for the matching dropdown.'));
				}
				else if ( ! in_array(@getimagesize($file->getPathname())['mime'] ?? null, ['image/png', 'image/jpeg'], true))
				{
					$validator->errors()->add('dropdown_icons.'.$index, __('Use a PNG or JPEG image up to 3,000 KB.'));
				}
			}
		}];
	}

	private function isValidDropdownIconPreview(string $icon): bool
	{
		$maxBytes = 3000 * 1024;
		if (strlen($icon) > 32 + 4 * ceil($maxBytes / 3)
			|| ! preg_match('~\Adata:(image/(?:png|jpeg));base64,([A-Za-z0-9+/]+={0,2})\z~', $icon, $parts))
		{
			return false;
		}

		$bytes = base64_decode($parts[2], true);
		return $bytes !== false && strlen($bytes) <= $maxBytes
			&& (@getimagesizefromstring($bytes)['mime'] ?? null) === $parts[1];
	}

	protected function failedValidation(Validator $validator)
	{
		throw new HttpResponseException(response()->json(['success' => false, 'status' => 'failed', 'message' => $validator->errors()], 422));
	}
}
