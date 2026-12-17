<?php

namespace App\Http\Controllers\Web\Awesome_Admin;

use App\Http\Controllers\Controller;

use App\Models\Awesome_Admin\Account;
use App\Models\Awesome_Admin\Roles;
use App\Models\Awesome_Admin\Permissions;
use App\Models\Awesome_Admin\Custom_Permissions;

use App\Models\Awesome_Admin\Sub_Menu_FE_JSON;
use App\Models\Awesome_Admin\Side_Menu_FE_JSON;
use App\Support\FrontendMenuBuilder;
use Illuminate\Validation\ValidationException;
use App\Models\Awesome_Admin\Parent_Menu_FE_JSON;
use App\Models\Awesome_Admin\Category_Menu_FE_JSON;
use App\Models\Awesome_Admin\Parent_Menu_FE_Dropdown_Config;
use App\Support\FrontendMenuDropdownConfigNormalizer;

use App\Support\MenuIcon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Number;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

use App\Http\Requests\Awesome_Admin\MenuRequest;
use App\Http\Requests\Awesome_Admin\AddMenuRequest;
use App\Http\Requests\Awesome_Admin\AddSubmenuRequest;

class Awesome_Admin_Menu_FE_Controller extends Controller
{
	protected $max_file_size = '3000'; // KB

	protected $mime_types = ['image/png', 'image/jpeg'];

	public function __construct(Account $user)
	{
		if ( ! $user->isAdmin())
		{
			abort(403);
		}
	}

	/**
	 * Display a listing of the resource.
	 */

	public function index()
	{
		return view('awesome_admin.menu.frontend.awesome_admin_menu_fe');
	}

	/**
	 * Show the form for creating a new resource.
	 */

	public function create()
	{
		//
	}

	/**
	 * Show the form for creating a new resource.
	 */

	public function create_submenu(MenuRequest $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try
		{
			if ($request->validated())
			{
				$getParentName = $this->getParentName($request->input('parent_code'));

				$role = Sub_Menu_FE_JSON::create(['parent_code' => $request->input('parent_code'), 'parent_name' => $getParentName]);

				DB::commit();

				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'		=> true,
						'status'		=> 'success',
						'message'		=> t('Data successfully created')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('success', t('Data successfully created'));
				}
			}
		}
		catch (\Throwable $th) 
		{
			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'	=> false,
					'status' 	=> 'failed',
					'message'	=> $th->getMessage()
				
				], 500);
			} 
			else 
			{
				$response = redirect()
					->back()
					->with('failed', $th->getMessage());
			}

			DB::rollBack();
		} 
		finally 
		{
			return $response;
		} 
	}

	/**
	 * Store a newly created resource in storage.
	 */

	public function store(Request $request)
	{
		//
	}

	/**
	 * Display the specified resource.
	 */

	public function show()
	{
		//
	}

	public function sidemenu()
	{
		$menu = Side_Menu_FE_JSON::header()->firstOrFail();
		$pages = ['/', '/home', '/article', '/auth/login', '/auth/signup'];

		return view('awesome_admin.menu.frontend.awesome_admin_menu_sidemenu_fe', [
			'items' => FrontendMenuBuilder::sidemenus($menu, true),
			'version' => $menu->version(),
			'pages' => $pages
		]);
	}

	public function update_sidemenu(Request $request)
	{
		$data = $request->validate([
			'version' => 'required|string|size:64',
			'count' => 'required|integer|min:0|max:'.Side_Menu_FE_JSON::MAX_BUTTONS,
			'menu_vars' => 'sometimes|array|list|max:'.Side_Menu_FE_JSON::MAX_BUTTONS,
			'menu_vars.*' => 'required|array:id,sidemenu_name,sidemenu_link,sidemenu_type,sidemenu_icon_type,sidemenu_icon_custom,sidemenu_description,style,active,new_tab,icon',
			'menu_vars.*.id' => 'nullable|uuid|distinct',
			'menu_vars.*.sidemenu_name' => 'required|string|max:60',
			'menu_vars.*.sidemenu_link' => ['required','string','max:2048', function ($attribute, $value, $fail) {
				if ( ! FrontendMenuBuilder::validSidemenuLink($value)) $fail(t('Enter a valid link or site path.'));
			}],
			'menu_vars.*.sidemenu_type' => 'required|in:page,custom',
			'menu_vars.*.sidemenu_icon_type' => 'required|in:none,custom_input,upload_file',
			'menu_vars.*.sidemenu_description' => 'nullable|string|max:255',
			'menu_vars.*.sidemenu_icon_custom' => 'nullable|string|max:'.MenuIcon::MAX_LENGTH,
			'menu_vars.*.icon' => 'nullable|image|mimes:png,jpg,jpeg|max:3000',
			'menu_vars.*.style' => 'required|in:solid,outline,link',
			'menu_vars.*.active' => 'required|boolean',
			'menu_vars.*.new_tab' => 'required|boolean'
		]);

		$items = $data['menu_vars'] ?? [];
		if (count($items) === 2 && $items[0]['sidemenu_link'] === $items[1]['sidemenu_link']
			&& $items[0]['sidemenu_name'] === $items[1]['sidemenu_name'])
		{
			throw ValidationException::withMessages(['menu_vars' => t('Use different labels for buttons with the same link.')]);
		}
		if (count($items) !== (int) $data['count'])
		{
			throw ValidationException::withMessages(['menu_vars' => t('Check the number of buttons.')]);
		}

		$uploaded = [];
		try
		{
			$menu = DB::transaction(function () use ($items, $data, &$uploaded)
			{
				$menu = Side_Menu_FE_JSON::header()->lockForUpdate()->firstOrFail();
				if ($menu->version() !== $data['version'])
				{
					throw ValidationException::withMessages(['version' => t('Sidemenus changed in another tab. Reload before saving.')]);
				}

				$previous = collect($menu->menu_vars)->keyBy('id');
				$buttons = [];
				foreach ($items as $index => $item)
				{
					$id = $item['id'] ?? (string) Str::uuid();
					$path = '';
					$custom = '';
					if ($item['sidemenu_icon_type'] === 'upload_file')
					{
						$path = $previous->get($id)['sidemenu_icon_path'] ?? '';
						if (isset($item['icon']))
						{
							$file = $item['icon']->store('icons/side_menu', 'public');
							if ( ! $file) throw ValidationException::withMessages(['icon' => t('Unable to store the icon.')]);
							$uploaded[] = $file;
							$path = basename($file);
						}
						if ( ! $path) throw ValidationException::withMessages(["menu_vars.$index.icon" => t('Choose an icon image.')]);
					}
					elseif ($item['sidemenu_icon_type'] === 'custom_input')
					{
						$custom = FrontendMenuBuilder::safeIconHtml($item['sidemenu_icon_custom'] ?? '');
						if ($custom === '') throw ValidationException::withMessages(["menu_vars.$index.icon" => t('Enter a static SVG or choose a Font Awesome icon.')]);
					}

					unset($item['icon']);
					$item['id'] = $id;
					$item['active'] = (bool) $item['active'];
					$item['new_tab'] = (bool) $item['new_tab'];
					$item['sidemenu_icon_path'] = $path;
					$item['sidemenu_icon_custom'] = $custom;
					$buttons[] = $item;
				}

				// Keep files referenced by the current list and its one-step backup.
				$oldPaths = array_column($menu->menu_vars_backup ?? [], 'sidemenu_icon_path');
				$menu->menu_vars_backup = $menu->menu_vars;
				$menu->menu_vars = $buttons;
				$menu->save();

				// MySQL may reorder JSON keys. Return the stored version while we still hold the row lock.
				$menu->refresh();

				$kept = array_column(array_merge($menu->menu_vars_backup ?? [], $buttons), 'sidemenu_icon_path');
				$unused = array_diff(array_filter($oldPaths), $kept);
				DB::afterCommit(static function () use ($unused)
				{
					foreach ($unused as $path)
					{
						rescue(fn () => Storage::disk('public')->delete('icons/side_menu/'.basename($path)));
					}
				});
				return $menu;
			});
		}
		catch (\Throwable $exception)
		{
			if ($uploaded) Storage::disk('public')->delete($uploaded);
			throw $exception;
		}

		return response()->json([
			'success' => true,
			'message' => t('Data successfully updated'),
			'version' => $menu->version(),
			'data' => FrontendMenuBuilder::sidemenus($menu, true)
		]);
	}

	public function submenu()
	{
		return view('awesome_admin.menu.frontend.awesome_admin_menu_submenu_fe');
	}

	public function submenu_detail(string $idOrSlug)
	{
		$getDetailMenu = Sub_Menu_FE_JSON::find($idOrSlug);

		if ( ! $getDetailMenu)
		{			
			$getDetailMenu = Sub_Menu_FE_JSON::where('parent_code', $idOrSlug)->first();
		}

		if ($getDetailMenu)
		{
			return view('awesome_admin.menu.frontend.awesome_admin_menu_submenu_detail_fe', ['data' => $getDetailMenu, 'idOrSlug' => $idOrSlug]);
		}

		abort(404);
	}

	public function parentmenu()
	{
		$listCategoryMenu = json_decode($this->listDataCategoryMenuForParentMenu()->getContent(), true);

		if (isset($listCategoryMenu) && isset($listCategoryMenu['data']))
		{
			$getListCategoryMenu['data'] = $listCategoryMenu['data'];
		}
		else
		{
			$getListCategoryMenu['data'] = [];
		}

		// dd($listCategoryMenu['data']);

		return view('awesome_admin.menu.frontend.awesome_admin_parent_menu_fe', ['categorymenu' => $getListCategoryMenu]);
	}

	public function categorymenu()
	{
		return view('awesome_admin.menu.frontend.awesome_admin_category_menu_fe');
	}

	/**
	 * Show the form for editing the specified resource.
	 */

	public function edit()
	{
		//
	}

	/**
	 * Update the specified resource in storage.
	 */

	public function update(Request $request)
	{
		//
	}

	/**
	 * Update the specified resource in storage.
	 */

	public function update_parentmenu(Request $request)
	{
		$getJSONDecodeMenuVars = MenuIcon::normalizeItems(json_decode($request->input('menu_vars'), true), 'parent');

		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			$getDetailMenuParentJSON 	= Parent_Menu_FE_JSON::find(1);

			for ($i = 0; $i < count($getJSONDecodeMenuVars); $i++) 
			{
				if ( ! empty($_FILES['parent_icon_'.$i]['name']))
				{
					if (formatSizeUnitsOnlyNumber($request->file('parent_icon_'.$i)->getSize()) <= $this->max_file_size)
					{
						if (in_array($request->file('parent_icon_'.$i)->getMimeType(), $this->mime_types))
						{
							// Delete old image and replace with the above one
							if (Storage::disk('public')->exists('icons/parent_menu/'.$getJSONDecodeMenuVars[$i]['parent_icon_path']))
							{
								$this->deleteFile($getJSONDecodeMenuVars[$i]['parent_icon_path'], 'icons/parent_menu');
							}

							// Replace with new one
							$getJSONDecodeMenuVars[$i]['parent_icon_path'] = $this->upload_image_parentmenu($request->file(), $i);
						}
						else
						{
							throw new \Exception('Format file or mime type invalid');
						}
					}
					else
					{
						$size = Number::fileSize($this->max_file_size * 1024);

						throw new \Exception('File size is larger than allowed (Max '.$size.')');
					}
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['parent_icon_path']))
				{
					$getJSONDecodeMenuVars[$i]['parent_icon_path'] = '';
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['parent_code']) || $getJSONDecodeMenuVars[$i]['parent_code'] == '')
				{
					$getJSONDecodeMenuVars[$i]['parent_code'] = Str::random(22);
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['parent_icon_type']))
				{
					$getJSONDecodeMenuVars[$i]['parent_icon_type'] = '';
				}

				if ($getJSONDecodeMenuVars[$i]['parent_icon_type'] == 'custom_input')
				{
					// Delete old image and replace with the above one
					if (Storage::disk('public')->exists('icons/parent_menu/'.$getJSONDecodeMenuVars[$i]['parent_icon_path']))
					{
						$this->deleteFile($getJSONDecodeMenuVars[$i]['parent_icon_path'], 'icons/parent_menu');
					}
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['parent_roles']))
				{
					$getJSONDecodeMenuVars[$i]['parent_roles'] = '';
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['parent_permissions']))
				{
					$getJSONDecodeMenuVars[$i]['parent_permissions'] = '';
				}

				$getValueCategoryCode = ($getJSONDecodeMenuVars[$i]['category_code'] !== '') ? $getJSONDecodeMenuVars[$i]['category_code'] : NULL;
				$customPermission = Custom_Permissions::where('parent_code', $getJSONDecodeMenuVars[$i]['parent_code'])->update(['category_code' => $getValueCategoryCode]);
			}

			$getDetailMenuParentJSON->fill(['menu_vars' => json_encode($getJSONDecodeMenuVars), 'menu_vars_backup' => $getDetailMenuParentJSON->menu_vars]);

			if ($getDetailMenuParentJSON->save())
			{
				// DB Commit if data successfully saved
				DB::commit();
			
				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'   => true,
						'status'    => 'success',
						'message'   => t('Data successfully updated')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('success', t('Data successfully updated'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/**
	 * Update the specified resource in storage.
	 */

	public function update_submenu_detail(string $idOrSlug)
	{
		$getJSONDecodeMenuVars = MenuIcon::normalizeItems(json_decode(request()->input('menu_vars'), true), 'submenu');

		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			$getDetailMenuParentJSON 	= Sub_Menu_FE_JSON::where('parent_code', $idOrSlug)->first();

			for ($i = 0; $i < count($getJSONDecodeMenuVars); $i++) 
			{
				if ( ! empty($_FILES['submenu_icon_'.$i]['name']))
				{
					if (formatSizeUnitsOnlyNumber(request()->file('submenu_icon_'.$i)->getSize()) <= $this->max_file_size)
					{
						if (in_array(request()->file('submenu_icon_'.$i)->getMimeType(), $this->mime_types))
						{
							// Delete old image and replace with the above one
							if (Storage::disk('public')->exists('icons/sub_menu/'.$getJSONDecodeMenuVars[$i]['submenu_icon_path']))
							{
								$this->deleteFile($getJSONDecodeMenuVars[$i]['submenu_icon_path'], 'icons/sub_menu');
							}

							// Replace with new one
							$getJSONDecodeMenuVars[$i]['submenu_icon_path'] = $this->upload_image_submenu(request()->file(), $i);
						}
						else
						{
							throw new \Exception('Format file or mime type invalid');
						}
					}
					else
					{
						$size = Number::fileSize($this->max_file_size * 1024);

						throw new \Exception('File size is larger than allowed (Max '.$size.')');
					}
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_code']) || $getJSONDecodeMenuVars[$i]['submenu_code'] == '')
				{
					$getJSONDecodeMenuVars[$i]['submenu_code'] = Str::random(22);
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_icon_path']))
				{
					$getJSONDecodeMenuVars[$i]['submenu_icon_path'] = '';
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_icon_type']))
				{
					$getJSONDecodeMenuVars[$i]['submenu_icon_type'] = '';
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_description']))
				{
					$getJSONDecodeMenuVars[$i]['submenu_description'] = '';
				}

				if ($getJSONDecodeMenuVars[$i]['submenu_icon_type'] == 'custom_input')
				{
					// Delete old image and replace with the above one
					if (Storage::disk('public')->exists('icons/sub_menu/'.$getJSONDecodeMenuVars[$i]['submenu_icon_path']))
					{
						$this->deleteFile($getJSONDecodeMenuVars[$i]['submenu_icon_path'], 'icons/sub_menu');
					}
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_roles']))
				{
					$getJSONDecodeMenuVars[$i]['submenu_roles'] = '';
				}

				if ( ! isset($getJSONDecodeMenuVars[$i]['submenu_permissions']))
				{
					$getJSONDecodeMenuVars[$i]['submenu_permissions'] = '';
				}
			}

			$getDetailMenuParentJSON->fill(['menu_vars' => json_encode($getJSONDecodeMenuVars), 'menu_vars_backup' => $getDetailMenuParentJSON->menu_vars]);

			if ($getDetailMenuParentJSON->save())
			{
				// DB Commit if data successfully saved
				DB::commit();
			
				if (request()->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'   => true,
						'status'    => 'success',
						'message'   => t('Data successfully updated')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('success', t('Data successfully updated'));
				}
			}
		}
		catch (\Throwable $th) 
		{
			if (request()->wantsJson()) 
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/**
	 * Update the specified resource in storage.
	 */

	public function update_categorymenu(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			$getDetailMenuParentJSON 	= Category_Menu_FE_JSON::find(1);
			$getJSONDecodeMenuVars 		= json_decode($request->input('menu_vars'), true);

			for ($i = 0; $i < count($getJSONDecodeMenuVars); $i++) 
			{
				if ( ! isset($getJSONDecodeMenuVars[$i]['category_code']) || $getJSONDecodeMenuVars[$i]['category_code'] == '')
				{
					$getJSONDecodeMenuVars[$i]['category_code'] = Str::random(22);
				}
			}

			$getDetailMenuParentJSON->fill(['menu_vars' => json_encode($getJSONDecodeMenuVars), 'menu_vars_backup' => $getDetailMenuParentJSON->menu_vars]);

			if ($getDetailMenuParentJSON->save())
			{
				// DB Commit if data successfully saved
				DB::commit();
			
				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'   => true,
						'status'    => 'success',
						'message'   => t('Data successfully updated')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('success', t('Data successfully updated'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/**
	 * Delete Parent Menu
	 */
	
	public function delete_parentmenu(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			if (Storage::disk('public')->exists('icons/parent_menu/'.$request->input('path_file')))
			{
				Storage::disk('public')->delete('icons/parent_menu/'.$request->input('path_file'));
			}

			Custom_Permissions::where('menu_code', $request->input('menu_code'))->delete();
			Parent_Menu_FE_Dropdown_Config::where('menu_page', 'awesome_admin')->where('parent_code', $request->input('menu_code'))->delete();

			// DB Commit if data successfully saved
			DB::commit();

			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'   => true,
					'status'    => 'success',
					'message'   => t('Data successfully deleted')
				]);
			} 
			else 
			{
				$response = redirect()
				->back()
				->with('success', t('Data successfully deleted'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/*
	 * Delete Submenu
	 */

	public function delete_submenu(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try
		{
			$detail_data = Sub_Menu_FE_JSON::where('id', $request->route('idOrSlug'))->first();

			if ($detail_data)
			{
				$detail_data->delete();

				DB::commit();

				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'		=> true,
						'status'		=> 'success',
						'message'		=> t('Data successfully deleted')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('success', t('Data successfully deleted'));
				}
			}
			else
			{
				if ($request->wantsJson()) 
				{
					$response = response()->json(
					[
						'success'		=> false,
						'status'		=> 'failed',
						'message'		=> t('Data not found')
					]);
				} 
				else 
				{
					$response = redirect()
					->back()
					->with('failed', t('Data not found'));
				}

				// DB Rollback to get data back if fail to saving
				DB::rollBack();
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/**
	 * Delete Submenu Detail
	 */
	
	public function delete_submenu_detail(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			if (Storage::disk('public')->exists('icons/sub_menu/'.$request->input('path_file')))
			{
				Storage::disk('public')->delete('icons/sub_menu/'.$request->input('path_file'));
			}

			Custom_Permissions::where('menu_code', $request->input('menu_code'))->delete();

			DB::commit();

			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'   => true,
					'status'    => 'success',
					'message'   => t('Data successfully deleted')
				]);
			} 
			else 
			{
				$response = redirect()
				->back()
				->with('success', t('Data successfully deleted'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/*
	 * Delete Category Menu
	 */

	public function delete_categorymenu(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'	=> true,
					'status'	=> 'success',
					'message'	=> t('Data successfully deleted')
				]);
			} 
			else 
			{
				$response = redirect()
				->back()
				->with('success', t('Data successfully deleted'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/*
	 * Delete Custom Menu
	 */

	public function delete_custommenu(Request $request)
	{
		// We use DB transaction for safety
		DB::beginTransaction();	

		try 
		{
			Custom_Permissions::where('menu_code', $request->input('menu_code'))->delete();

			DB::commit();

			if ($request->wantsJson()) 
			{
				$response = response()->json(
				[
					'success'	=> true,
					'status'	=> 'success',
					'message'	=> t('Data successfully deleted')
				]);
			} 
			else 
			{
				$response = redirect()
				->back()
				->with('success', t('Data successfully deleted'));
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

			// DB Rollback to get data back if fail to saving
			DB::rollBack();
		}
		finally 
		{
			return $response;
		}
	}

	/**
	 * Remove the specified resource from storage.
	 */

	public function destroy()
	{
		//
	}

	public function listDataRoles()
	{
		$roles = Roles::get();

		if (count($roles) > 0)
		{
			foreach ($roles as $key => $value) 
			{
				$new_output[$key] = $value['name'];
			}
		}

		return response()->json(['success' => true, 'status' => 'success', 'message' => 'Data found', 'data' => $new_output]);
	}

	public function listDataPermissions()
	{
		$permissions = Permissions::get();

		if (count($permissions) > 0)
		{
			foreach ($permissions as $key => $value) 
			{
				$new_output[$key] = $value['name'];
			}
		}

		return response()->json(['success' => true, 'status' => 'success', 'message' => 'Data found', 'data' => $new_output]);
	}

	public function listDataCategoryMenu()
	{
		$menu_categorylist = Category_Menu_FE_JSON::where('menu_page', 'awesome_admin')->get();

		foreach ($menu_categorylist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			foreach ($menu_vars_decode as $key => $value) 
			{
				$menu_vars_decode2[$key] = $value;
			}
		}
		else
		{
			$menu_vars_decode2 = [];
		}

		return response()->json($menu_vars_decode2);
	}

	public function listDataParentMenu()
	{
		$menu_parentlist 	= Parent_Menu_FE_JSON::where('menu_page', 'awesome_admin')->get();
		$dropdownConfigs 	= Parent_Menu_FE_Dropdown_Config::where('menu_page', 'awesome_admin')->get()->keyBy('parent_code');
		$menu_vars_decode 	= [];
		$menu_vars_decode2 	= [];

		foreach ($menu_parentlist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			foreach ($menu_vars_decode as $key => $value) 
			{
				$menu_vars_decode2[$key] = $value;
				$parentCode = isset($menu_vars_decode2[$key]['parent_code']) ? $menu_vars_decode2[$key]['parent_code'] : '';
				$dropdownConfig = ($parentCode !== '' && isset($dropdownConfigs[$parentCode])) ? $dropdownConfigs[$parentCode] : null;

				if (isset($menu_vars_decode2[$key]['parent_icon_path']) && $menu_vars_decode2[$key]['parent_icon_path'] !== '')
				{
					$menu_vars_decode2[$key]['parent_icon_url'] = url($this->getImageURL($menu_vars_decode2[$key]['parent_icon_path']));
				}
				else
				{
					$menu_vars_decode2[$key]['parent_icon_url'] = '';
					$menu_vars_decode2[$key]['parent_icon_path'] = '';
				}

				$menu_vars_decode2[$key]['dropdown_config'] = $this->formatDropdownConfig($dropdownConfig);
				$menu_vars_decode2[$key]['dropdown_type'] = $menu_vars_decode2[$key]['dropdown_config']['dropdown_type'];
			}
		}
		else
		{
			$menu_vars_decode2 = [];
		}

		return response()->json($menu_vars_decode2);
	}

	public function listDataParentMenuDropdown(Request $request)
	{
		$menuPage 	= $request->input('menu_page', 'awesome_admin');
		$parentCode = $request->route('parentCode');
		$parentMenu = $this->findFrontendParentMenuByCode($parentCode, $menuPage);

		if ( ! $parentMenu)
		{
			return response()->json(
			[
				'success' 	=> false,
				'status' 	=> 'failed',
				'message' 	=> t('Data not found')
			], 404);
		}

		$dropdownConfig = Parent_Menu_FE_Dropdown_Config::where('menu_page', $menuPage)->where('parent_code', $parentCode)->first();

		return response()->json(
		[
			'success' 	=> true,
			'status' 	=> 'success',
			'message' 	=> t('Data found'),
			'data' 		=>
			[
				'parent_menu' 		=> $parentMenu,
				'submenus' 			=> $this->getFrontendSubmenuVars($parentCode),
				'dropdown_config' 	=> $this->formatDropdownConfig($dropdownConfig)
			]
		]);
	}

	public function update_parentmenu_dropdown(Request $request)
	{
		DB::beginTransaction();

		try
		{
			$menuPage 	= $request->input('menu_page', 'awesome_admin');
			$parentCode = $request->input('parent_code');

			if ( ! is_string($parentCode) || trim($parentCode) == '')
			{
				throw new \Exception(t('Parent menu code is required'));
			}

			$parentMenu = $this->findFrontendParentMenuByCode($parentCode, $menuPage);

			if ( ! $parentMenu)
			{
				throw new \Exception(t('Parent menu not found'));
			}

			$configJson = $request->input('config_json', []);
			$existingConfig = Parent_Menu_FE_Dropdown_Config::where('menu_page', $menuPage)
				->where('parent_code', $parentCode)
				->lockForUpdate()
				->first();
			$existingSettings = $this->formatDropdownConfig($existingConfig);
			$legacyConfig = is_string($configJson) ? json_decode($configJson, true) : $configJson;
			if (is_array($legacyConfig) && is_array($legacyConfig['bootstrap'] ?? []))
			{
				$legacyConfig['bootstrap'] = ($legacyConfig['bootstrap'] ?? [])
					+ array_intersect_key($existingSettings['config_json']['bootstrap'], array_flip(['model', 'spacing']));
				$configJson = $legacyConfig;
			}
			$normalized = FrontendMenuDropdownConfigNormalizer::normalize(
			[
				'dropdown_type' => $request->input('dropdown_type', 'none'),
				'mega_layout' => $request->input('mega_layout', 'columns'),
				'config_json' => $configJson
			]);
			// The legacy form does not edit styles or link modes and may send an older copy.
			unset($normalized['config_json']['styles'], $normalized['config_json']['responsive']);
			$normalized['config_json'] += array_intersect_key($existingSettings['config_json'], ['styles' => true, 'responsive' => true]);
			unset($normalized['config_json']['bootstrap']['spacing_link_modes']);
			$normalized['config_json']['bootstrap'] += array_intersect_key($existingSettings['config_json']['bootstrap'], ['spacing_link_modes' => true]);
			$normalized = $this->storeDropdownToggleIcon($request, $normalized, $existingSettings);

			Parent_Menu_FE_Dropdown_Config::updateOrCreate(
			[
				'menu_page' => $menuPage,
				'parent_code' => $parentCode
			],
			[
				'dropdown_type' => $normalized['dropdown_type'],
				'mega_layout' => $normalized['mega_layout'],
				'config_json' => $normalized['config_json']
			]);

			DB::commit();

			$response = response()->json(
			[
				'success' 	=> true,
				'status' 	=> 'success',
				'message' 	=> t('Data successfully updated'),
				'data' 		=> $normalized
			]);
		}
		catch (\Throwable $th)
		{
			DB::rollBack();

			$response = response()->json(
			[
				'success' 	=> false,
				'status' 	=> 'failed',
				'message' 	=> $th->getMessage()
			], 500);
		}
		finally
		{
			return $response;
		}
	}

	protected function formatDropdownConfig($dropdownConfig = null): array
	{
		if ($dropdownConfig)
		{
			$config = FrontendMenuDropdownConfigNormalizer::normalize(
			[
				'dropdown_type' => $dropdownConfig->dropdown_type,
				'mega_layout' => $dropdownConfig->mega_layout,
				'config_json' => $dropdownConfig->config_json
			]);

			return $this->withDropdownToggleIconUrl($config);
		}

		return $this->withDropdownToggleIconUrl(FrontendMenuDropdownConfigNormalizer::defaultConfig());
	}

	protected function storeDropdownToggleIcon(Request $request, array $config, array $existingConfig): array
	{
		$dropdownConfig = $config['config_json']['dropdown'];
		$existingDropdownConfig = $existingConfig['config_json']['dropdown'] ?? [];
		$existingIconPath = $existingDropdownConfig['toggle_icon_path'] ?? '';
		$iconType = $dropdownConfig['toggle_icon_type'];

		if ($iconType == 'upload_file')
		{
			if ($request->hasFile('dropdown_toggle_icon'))
			{
				$file = $request->file('dropdown_toggle_icon');

				if (formatSizeUnitsOnlyNumber($file->getSize()) > $this->max_file_size)
				{
					$size = Number::fileSize($this->max_file_size * 1024);

					throw new \Exception('File size is larger than allowed (Max '.$size.')');
				}

				if ( ! in_array($file->getMimeType(), $this->mime_types))
				{
					throw new \Exception('Format file or mime type invalid');
				}

				if ($existingIconPath !== '' && Storage::disk('public')->exists('icons/dropdown_toggle/'.$existingIconPath))
				{
					$this->deleteFile($existingIconPath, 'icons/dropdown_toggle');
				}

				$dropdownConfig['toggle_icon_path'] = $this->uploadFile($file, 'dropdown_toggle');
			}
			else
			{
				$dropdownConfig['toggle_icon_path'] = $existingIconPath;
			}

			$dropdownConfig['toggle_icon_custom'] = '';
		}
		else
		{
			if ($existingIconPath !== '' && Storage::disk('public')->exists('icons/dropdown_toggle/'.$existingIconPath))
			{
				$this->deleteFile($existingIconPath, 'icons/dropdown_toggle');
			}

			$dropdownConfig['toggle_icon_path'] = '';
			$dropdownConfig['toggle_icon_custom'] = ($iconType == 'custom_input') ? FrontendMenuBuilder::safeIconHtml($dropdownConfig['toggle_icon_custom']) : '';
		}

		$config['config_json']['dropdown'] = $dropdownConfig;

		return $this->withDropdownToggleIconUrl($config);
	}

	protected function withDropdownToggleIconUrl(array $config): array
	{
		$dropdownConfig = $config['config_json']['dropdown'];

		if ($dropdownConfig['toggle_icon_type'] == 'upload_file')
		{
			$iconUrl = $this->getImageURL($dropdownConfig['toggle_icon_path'], 'icons/dropdown_toggle');
			$dropdownConfig['toggle_icon_url'] = $iconUrl ? url($iconUrl) : '';
			$dropdownConfig['toggle_icon_custom'] = '';
		}
		else
		{
			$dropdownConfig['toggle_icon_url'] = '';

			if ($dropdownConfig['toggle_icon_type'] != 'custom_input')
			{
				$dropdownConfig['toggle_icon_custom'] = '';
			}
		}

		$config['config_json']['dropdown'] = $dropdownConfig;

		return $config;
	}

	protected function getFrontendParentMenuVars(string $menuPage = 'awesome_admin'): array
	{
		$parentMenu = Parent_Menu_FE_JSON::where('menu_page', $menuPage)->first();

		if ( ! $parentMenu || $parentMenu->menu_vars === 'null')
		{
			return [];
		}

		$decoded = json_decode($parentMenu->menu_vars, true);

		return is_array($decoded) ? $decoded : [];
	}

	protected function findFrontendParentMenuByCode(string $parentCode, string $menuPage = 'awesome_admin'): ?array
	{
		foreach ($this->getFrontendParentMenuVars($menuPage) as $value)
		{
			if (isset($value['parent_code']) && $value['parent_code'] === $parentCode)
			{
				if (isset($value['parent_icon_path']) && $value['parent_icon_path'] !== '')
				{
					$value['parent_icon_url'] = url($this->getImageURL($value['parent_icon_path']));
				}
				else
				{
					$value['parent_icon_url'] = '';
					$value['parent_icon_path'] = '';
				}

				return $value;
			}
		}

		return null;
	}

	protected function getFrontendSubmenuVars(string $parentCode): array
	{
		$submenuList = Sub_Menu_FE_JSON::where('parent_code', $parentCode)->first();

		if ( ! $submenuList || $submenuList->menu_vars === 'null')
		{
			return [];
		}

		$decoded = json_decode($submenuList->menu_vars, true);

		if ( ! is_array($decoded))
		{
			return [];
		}

		foreach ($decoded as $key => $value)
		{
			if (isset($decoded[$key]['submenu_icon_path']) && $decoded[$key]['submenu_icon_path'] !== '')
			{
				$decoded[$key]['submenu_icon_url'] = url($this->getImageURL($decoded[$key]['submenu_icon_path'], 'icons/sub_menu'));
			}
			else
			{
				$decoded[$key]['submenu_icon_url'] = '';
				$decoded[$key]['submenu_icon_path'] = '';
			}

			if ( ! isset($decoded[$key]['submenu_description']))
			{
				$decoded[$key]['submenu_description'] = '';
			}
		}

		return array_values($decoded);
	}

	public function listDataParentMenuForSubmenu()
	{
		$menu_parentlist = Parent_Menu_FE_JSON::where('menu_page', 'awesome_admin')->get();

		foreach ($menu_parentlist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			$menu_vars_decode2 = [];
			
			foreach ($menu_vars_decode as $key => $value) 
			{
				if ($menu_vars_decode[$key]['is_for_parent_menu'] == 'parent')
				{
					$menu_vars_decode2[$key] = $value;

					if (isset($menu_vars_decode2[$key]['parent_icon_path']) && $menu_vars_decode2[$key]['parent_icon_path'] !== '')
					{
						$menu_vars_decode2[$key]['parent_icon_url'] = url($this->getImageURL($menu_vars_decode2[$key]['parent_icon_path']));
					}
					else
					{
						$menu_vars_decode2[$key]['parent_icon_url'] = '';
						$menu_vars_decode2[$key]['parent_icon_path'] = '';
					}
				}
			}

			return response()->json(['success' => true, 'status' => 'success', 'message' => 'Data found', 'data' => $menu_vars_decode2]);
		}
		else
		{
			$menu_vars_decode2 = [];

			return response()->json(['success' => false, 'status' => 'failed', 'message' => 'Data not found']);
		}
	}

	public function listDataCategoryMenuForParentMenu()
	{
		$menu_categorylist = Category_Menu_FE_JSON::where('menu_page', 'awesome_admin')->get();

		foreach ($menu_categorylist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			foreach ($menu_vars_decode as $key => $value) 
			{
				$menu_vars_decode2[$key] = $value;
			}

			return response()->json(['success' => true, 'status' => 'success', 'message' => 'Data found', 'data' => $menu_vars_decode2]);
			// return response()->json($menu_vars_decode2);
		}
		else
		{
			$menu_vars_decode2 = [];

			return response()->json(['success' => false, 'status' => 'failed', 'message' => 'Data not found']);
		}
	}

	public function listDataSubmenu()
	{		
		$menulist = Sub_Menu_FE_JSON::get();
		// Resolve renamed parents without rewriting the stored submenu groups.
		$parents = Parent_Menu_FE_JSON::where('menu_page', 'awesome_admin')->value('menu_vars');
		$names = collect(json_decode($parents ?? '[]', true))->pluck('parent_name', 'parent_code');
		foreach ($menulist as $group)
		{
			$group->parent_name = $names->get($group->parent_code, $group->parent_name);
		}

		if ($menulist)
		{
			if (count($menulist) > 0)
			{
				return response()->json(['success' => true, 'status' => 'success', 'message' => 'Menu found', 'data' => $menulist]);
			}
			else
			{
				return response()->json(['success' => false, 'status' => 'failed', 'message' => 'No Menu']);
			}

		}
		else
		{
			return response()->json(['success' => false, 'status' => 'failed', 'message' => 'Data not found']);
		}
	}

	public function listDataSubmenuDetail(Request $request)
	{
		$menulist = Sub_Menu_FE_JSON::where('parent_code', $request->route('idOrSlug'))->get();

		foreach ($menulist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			foreach ($menu_vars_decode as $key => $value) 
			{
				$menu_vars_decode2[$key] = $value;

				if (isset($menu_vars_decode2[$key]['submenu_icon_path']) && $menu_vars_decode2[$key]['submenu_icon_path'] !== '')
				{
					$menu_vars_decode2[$key]['submenu_icon_url'] = url($this->getImageURL($menu_vars_decode2[$key]['submenu_icon_path'], 'icons/sub_menu'));
				}
				else
				{
					$menu_vars_decode2[$key]['submenu_icon_url'] = '';
					$menu_vars_decode2[$key]['submenu_icon_path'] = '';
				}

				if ( ! isset($menu_vars_decode2[$key]['submenu_description']))
				{
					$menu_vars_decode2[$key]['submenu_description'] = '';
				}
			}
		}
		else
		{
			$menu_vars_decode2 = [];
		}

		return response()->json($menu_vars_decode2);
	}

	public function listDataRoutes()
	{
		$routeList = Route::getRoutes();
		$usesBlacklist = ['submenu', 'edit', 'listdata', 'listData', 'detailData', 'setLanguage'];
		$output = [];
		$i = 0;

		foreach ($routeList as $value)
		{
			$getFirstRouteName = explode('.', $value->getName());
			$getUses = explode('@', $value->getAction('uses'));
			$getFilteredUses = isset($getUses[1]) ? $getUses[1] : '';

			// if ( ! in_array($getFilteredUses, $usesBlacklist) &&
			if ( ! preg_match('/'.implode('|', $usesBlacklist).'/i', $getFilteredUses, $match) &&
				$getFirstRouteName[0] == 'cms' && $getFirstRouteName[1] !== 'core' &&
				$value->methods()[0] == 'GET')
			{
				// $output[$i] = $value->uri().' => '.$getFilteredUses;
				$output[$i] = ['name' => $getFilteredUses, 'uri' => $value->uri()];

				$i++;
			}
		}

		return response()->json(['status' => 'success', 'message' => 'Data found', 'data' => $output]);
	}

	public function upload_image_parentmenu(array $attr, string $index_file)
	{
		if ( ! empty($attr['parent_icon_'.$index_file]))
		{
			$file = $attr['parent_icon_'.$index_file];
			$path = 'parent_menu';

			if (is_string($attr['parent_icon_'.$index_file]))
			{
				if ( ! preg_match('/^data:image\/(\w+);base64,/', $file))
				{
					return false;
				}

				$imageData 		= substr($file, strpos($file, ',') + 1);
				$decodedImage 	= base64_decode($imageData, true);

				if ( ! $decodedImage || ! $this->isValidImage($decodedImage))
				{
					return false;
				}

				$uploadedFile 	= Helper::decodeBase64($file, $path, $attr['key'], "tmp", null, 2);
				$fileType   	= Helper::getFileType($file);
				$fileExtension  = explode('/', $fileType)[1];
			}
			else
			{
				$uploadedFile 	= $this->uploadFile($file, $path);
				$extension 		= $file->extension();
			}

			return $uploadedFile;
		}
	}

	public function upload_image_submenu(array $attr, string $index_file)
	{
		if ( ! empty($attr['submenu_icon_'.$index_file]))
		{
			$file = $attr['submenu_icon_'.$index_file];
			$path = 'sub_menu';

			if (is_string($attr['submenu_icon_'.$index_file]))
			{
				if ( ! preg_match('/^data:image\/(\w+);base64,/', $file))
				{
					return false;
				}

				$imageData 		= substr($file, strpos($file, ',') + 1);
				$decodedImage 	= base64_decode($imageData, true);

				if ( ! $decodedImage || ! $this->isValidImage($decodedImage))
				{
					return false;
				}

				$uploadedFile 	= Helper::decodeBase64($file, $path, $attr['key'], "tmp", null, 2);
				$fileType   	= Helper::getFileType($file);
				$fileExtension  = explode('/', $fileType)[1];
			}
			else
			{
				$uploadedFile 	= $this->uploadFile($file, $path);
				$extension 		= $file->extension();
			}

			return $uploadedFile;
		}
	}

	protected function uploadFile($file, $path)
	{
		if ($file) 
		{
			$fileName = uniqid("{$path}_").'.'.$file->getClientOriginalExtension();
			$file->storeAs('icons/'.$path, $fileName, 'public');

			return $fileName;
		}

		return null;
	}

	protected function deleteFile($fileImage = '', $path = 'icons/parent_menu')
	{
		if ($fileImage) 
		{
			Storage::disk('public')->delete($path.'/'.$fileImage);
		}

		return null;
	}

	public function getImageURL($fileImage = '', $path = 'icons/parent_menu')
	{
		if (Storage::disk('public')->exists($path.'/'.$fileImage))
		{
			return Storage::url($path.'/'.$fileImage);
		}

		return null;
	}

	private function isValidImage($data)
	{
		// Write your validation logic here
		// For example, you can use getimagesize or imagecreatefromstring
		// Here's a simple example using getimagesize:
		$imageInfo = getimagesizefromstring($data);
	}

	public function getParentName($parent_code)
	{
		$menu_parentlist = Parent_Menu_FE_JSON::where('menu_page', 'awesome_admin')->get();

		foreach ($menu_parentlist as $key0 => $value0) 
		{
			if ($value0['menu_vars'] !== 'null')
			{
				$menu_vars_decode = json_decode($value0['menu_vars'], true);
			}
			else
			{
				$menu_vars_decode = [];
			}
		}

		if (is_array($menu_vars_decode) && count($menu_vars_decode) > 0)
		{
			$menu_vars_decode2 = null;

			foreach ($menu_vars_decode as $key => $value) 
			{
				if ($menu_vars_decode[$key]['parent_code'] == $parent_code &&
					$menu_vars_decode[$key]['is_for_parent_menu'] == 'parent')
				{
					$menu_vars_decode2 = $value['parent_name'];
				}
			}

			return $menu_vars_decode2;
		}
		else
		{
			$menu_vars_decode2 = null;

			return $menu_vars_decode2;
		}
	}

	public function getVersionMenu()
	{
		return response()->json(site_config()->management_menu);
	}

	public function checkParentMenuLink(AddMenuRequest $request)
	{
		$parentMenu = Parent_Menu_FE_JSON::where('menu_page', 'awesome_admin')->first();
		$parentMenuVars_decode = json_decode($parentMenu['menu_vars'], TRUE);

		if (is_array($parentMenuVars_decode) && count($parentMenuVars_decode) > 0)
		{
			$getResultParentMenu = collect($parentMenuVars_decode)->filter(fn($value, $key) => $value['parent_link'] == $request->input('parent_link'))->first();

			if ($getResultParentMenu)
			{
				$response = ['success' => false, 'status' => 'failed', 'message' => t('The entered link already exists in the menu')];
			}
			else
			{
				$response = ['success' => true, 'status' => 'success', 'message' => t('Link can be added')];
			}
		}
		else
		{
			$response = ['success' => true, 'status' => 'success', 'message' => t('Link can be added')];
		}

		return response()->json($response);
	}

	public function checkSubmenuLink(AddSubmenuRequest $request)
	{
		$subMenu = Sub_Menu_FE_JSON::where('parent_code', $request->input('parent_code'))->first();
		$subMenuVars_decode = json_decode($subMenu['menu_vars'], TRUE);

		if (is_array($subMenuVars_decode) && count($subMenuVars_decode) > 0)
		{
			$getResultSubmenu = collect($subMenuVars_decode)->filter(fn($value, $key) => $value['submenu_link'] == $request->input('submenu_link'))->first();

			if ($getResultSubmenu)
			{
				$response = ['success' => false, 'status' => 'failed', 'message' => t('The entered link already exists in the menu')];
			}
			else
			{
				$response = ['success' => true, 'status' => 'success', 'message' => t('Link can be added')];
			}
		}
		else
		{
			$response = ['success' => true, 'status' => 'success', 'message' => t('Link can be added')];
		}

		return response()->json($response);
	}
}
