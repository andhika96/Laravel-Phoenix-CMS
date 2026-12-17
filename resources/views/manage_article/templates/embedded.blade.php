<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title')</title>
    <link href="{{ asset('assets/plugins/bootstrap/5.3.6_custom/bootstrap.min.css') }}" rel="stylesheet">
    <link href="{{ asset('assets/plugins/fontawesome/5.15.3/css/all.min.css') }}" rel="stylesheet">
    <link href="{{ asset('assets/css/cms/cms-bootstrap-theme.css') }}" rel="stylesheet">
    <style>body { padding: .75rem; color: #172033; background: #f7f9fc; } .ph-btn-theme { --bs-btn-bg: #315aa1; --bs-btn-border-color: #315aa1; --bs-btn-color: #fff; --bs-btn-hover-bg: #234582; --bs-btn-hover-color: #fff; }</style>
    @stack('css')
</head>
<body>
    @yield('content')
    <script src="{{ asset('assets/plugins/bootstrap/5.3.6/js/bootstrap.bundle.min.js') }}"></script>
    <script src="{{ asset('assets/plugins/axios/v1/1.7.7.js') }}"></script>
    <script>if (window.axios) axios.defaults.headers.common['X-CSRF-TOKEN'] = @json(csrf_token());</script>
    @stack('js')
</body>
</html>
