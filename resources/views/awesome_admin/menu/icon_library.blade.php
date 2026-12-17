@pushonce('css')
	<link rel="stylesheet" href="{{ asset('assets/css/menu-icon-library.css?v=').filemtime(public_path('assets/css/menu-icon-library.css')) }}">
@endpushonce

<dialog id="menuIconLibrary" aria-labelledby="menuIconLibraryTitle" data-catalog-module="{{ asset('assets/js/vue3/workflow/workflow-icons.js') }}">
    <div class="menu-icon-library-header">
        <h2 id="menuIconLibraryTitle"><i class="fab fa-font-awesome-flag" aria-hidden="true"></i> Icon Library</h2>
        <button type="button" class="btn-close" id="menuIconLibraryDismiss" aria-label="Close Icon Library"></button>
    </div>
    <div class="menu-icon-library-body">
        <div id="menuIconLibraryGroups" class="menu-icon-library-groups" role="group" aria-label="Icon styles"></div>
        <div class="menu-icon-library-content">
            <label for="menuIconLibrarySearch" class="visually-hidden">Search Font Awesome icons</label>
            <input type="search" class="form-control" id="menuIconLibrarySearch" placeholder="Filter by name…" autocomplete="off" autofocus>
            <div class="menu-icon-library-results">
                <p id="menuIconLibraryStatus" class="menu-muted" role="status" hidden></p>
                <div id="menuIconLibraryGrid" class="menu-icon-library-grid" role="group" aria-label="Matching icons"></div>
                <button type="button" id="menuIconLibraryMore" class="btn btn-outline-secondary btn-sm" hidden>Show more icons</button>
                <button type="button" id="menuIconLibraryRetry" class="btn btn-outline-secondary btn-sm" hidden>Try again</button>
            </div>
        </div>
    </div>
    <div class="menu-icon-library-footer">
        <span id="menuIconLibrarySelected" aria-live="polite">Select an icon</span>
        <div class="menu-icon-library-actions">
            <button type="button" id="menuIconLibraryClose" class="btn btn-outline-secondary btn-sm">Cancel</button>
            <button type="button" id="menuIconLibraryInsert" class="btn btn-primary btn-sm" disabled>Insert</button>
        </div>
    </div>
</dialog>

@pushonce('js')
	<script src="{{ asset('assets/js/vue3/manage_menu/menu-icon-library.js?v=').filemtime(public_path('assets/js/vue3/manage_menu/menu-icon-library.js')) }}"></script>
@endpushonce
