<?php

namespace App\Http\Requests\Awesome_Admin;

use App\Support\FrontendHeaderNavigationConfigNormalizer;
use App\Support\FrontendMenuDropdownConfigNormalizer;
use App\Support\FrontendMenuDropdownStyle;
use App\Support\HeaderNavigationDesign;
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

		$this->merge(array_intersect_key($decoded, array_flip(['is_active', 'config_json', 'dropdown_changes', 'header_version'])));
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
			'header_version' => 'sometimes|string|size:64',
			'config_json' => 'required|array',
			'config_json.colors' => 'required|array',
			'config_json.layout' => 'required|array',
			'config_json.layout.sidemenus' => 'sometimes|array:desktop,tablet,mobile',
			'config_json.layout.sidemenus.desktop' => 'sometimes|array:position,direction,align,content,gap',
			'config_json.layout.sidemenus.tablet' => 'sometimes|array:position,direction,align,content,gap,menu_spacing,button_spacing',
			'config_json.layout.sidemenus.mobile' => 'sometimes|array:position,direction,align,content,gap,menu_spacing,button_spacing',
			'config_json.layout.sidemenus.desktop.position' => 'sometimes|in:before,after,below,hidden',
			'config_json.layout.sidemenus.tablet.position' => 'sometimes|in:before,after,bar,hidden',
			'config_json.layout.sidemenus.mobile.position' => 'sometimes|in:before,after,bar,hidden',
			'config_json.layout.sidemenus.*.direction' => 'sometimes|in:row,column',
			'config_json.layout.sidemenus.*.align' => 'sometimes|in:start,center,end,stretch',
			'config_json.layout.sidemenus.*.content' => 'sometimes|in:both,label,icon',
			'config_json.layout.sidemenus.*.gap' => 'sometimes|integer|between:0,32',
			'config_json.layout.sidemenus.*.menu_spacing' => 'sometimes|integer|between:0,240',
			'config_json.layout.sidemenus.*.button_spacing' => 'sometimes|integer|between:0,240',
			'config_json.behavior' => 'required|array',
			'config_json.effects' => 'required|array',
			'config_json.sizing' => 'required|array',
			'dropdown_changes' => 'sometimes|array|list',
			'dropdown_changes.*' => 'array:parent_code,dropdown_type,mega_layout,config_json,version,icon_preview',
			'dropdown_changes.*.parent_code' => 'required|string|max:100|distinct:strict',
			'dropdown_changes.*.dropdown_type' => 'required|in:none,bootstrap,mega',
			'dropdown_changes.*.mega_layout' => 'required|in:columns,cards,featured,category_grid',
			'dropdown_changes.*.config_json' => 'present|array:dropdown,bootstrap,mega,units,styles,responsive',
			'config_json.design' => 'sometimes|array:desktop,tablet,mobile,breakpoints',
			'dropdown_changes.*.config_json.responsive' => 'sometimes|array:desktop,tablet,mobile',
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

		$style = 'dropdown_changes.*.config_json.styles';
		$rules[$style] = 'sometimes|array:panel,item,featured';
		$rules[$style.'.panel'] = 'sometimes|array:background,border,border_width,radius,shadow';
		$rules[$style.'.panel.background'] = $pointerColor;
		$rules[$style.'.panel.border'] = $pointerColor;
		$rules[$style.'.panel.shadow'] = ['sometimes', 'string', Rule::in(array_keys(FrontendMenuDropdownStyle::SHADOWS))];
		foreach (FrontendMenuDropdownStyle::PANEL_SIZES as $key => $max)
		{
			$rules[$style.'.panel.'.$key] = 'sometimes|integer|between:0,'.$max;
		}
		foreach (['item', 'featured'] as $area)
		{
			$rules[$style.'.'.$area] = 'sometimes|array:'.implode(',', FrontendMenuDropdownStyle::STATES);
			$rules[$style.'.'.$area.'.*'] = 'array:'.implode(',', FrontendMenuDropdownStyle::fields($area));
			$rules[$style.'.'.$area.'.*.*'] = ['required', 'string', 'max:64', static function ($attribute, $value, $fail) use ($area): void {
				$key = substr($attribute, strrpos($attribute, '.') + 1);
				if (FrontendMenuDropdownStyle::color($area, $key, $value) === null)
				{
					$fail(__('Choose a matching color or enter a valid dropdown color.'));
				}
			}];
		}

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

			$design = $this->input('config_json.design', []);
			if (HeaderNavigationDesign::normalize($design) != $design)
			{
				$validator->errors()->add('config_json.design', __('Check the responsive values and breakpoint order.'));
			}

			$changes = $this->input('dropdown_changes', []);
			foreach ($changes as $index => $change)
			{
				$responsive = $change['config_json']['responsive'] ?? [];
				if (HeaderNavigationDesign::menu($responsive) != $responsive)
				{
					$validator->errors()->add("dropdown_changes.$index.config_json.responsive", __('Check the responsive menu values.'));
				}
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
