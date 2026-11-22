<?php

app('router')->setCompiledRoutes(
    array (
  'compiled' => 
  array (
    0 => false,
    1 => 
    array (
      '/oauth/token' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.token',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/oauth/authorize' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.authorizations.authorize',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'passport.authorizations.approve',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'passport.authorizations.deny',
          ),
          1 => NULL,
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/oauth/device' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.device',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/oauth/device/code' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.device.code',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/oauth/token/refresh' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.token.refresh',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/oauth/device/authorize' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'passport.device.authorizations.authorize',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'passport.device.authorizations.approve',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'passport.device.authorizations.deny',
          ),
          1 => NULL,
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/_ignition/health-check' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'ignition.healthCheck',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/_ignition/execute-solution' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'ignition.executeSolution',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/_ignition/update-config' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'ignition.updateConfig',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/auth/login' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.auth.login',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/auth/signup' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.auth.signup',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/testing/benchmark-db' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.cms.core.testing.benchmark',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/testing/benchmark-db2' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.cms.core.testing.benchmark2',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/account' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.account.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.account.update',
          ),
          1 => NULL,
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/dashboard' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.dashboard.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/notification' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.notification.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/article' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.article.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/event' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/event/registrations' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.registrations.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_article' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_article/bulk' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.bulk_update',
          ),
          1 => NULL,
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_article/statuses' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.statuses',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_article/categories' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.categories.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.categories.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_article/templates' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.templates.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.templates.update',
          ),
          1 => NULL,
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_event' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_event/bulk' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.bulk_update',
          ),
          1 => NULL,
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_event/categories' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.categories.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.categories.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/manage_coverimage' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_coverimage.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_coverimage.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/workflow' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/config' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.config.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/themes' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.themes.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/smtp' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.smtp.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/header-navigation' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.header_navigation.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/users' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.users.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/roles' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.roles.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/permissions' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.permissions.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/languages' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.languages.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/menus/backend' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.menus.backend',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/awesome_admin/menus/frontend' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.awesome_admin.menus.frontend',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/bootstrap' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.bootstrap',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/profiles' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.profiles.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/settings' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.settings.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.settings.save',
          ),
          1 => NULL,
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/settings/test' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.settings.test',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.browse',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.rename',
          ),
          1 => NULL,
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.delete',
          ),
          1 => NULL,
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/folders' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.folders.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.folders.create',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/details' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.details',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/upload' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.upload',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/move' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.move',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/star' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.star',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/delete-preview' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.delete_preview',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/delete-batch' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.delete_many',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/preview' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.preview',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/assets/download' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.assets.download',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/uploads' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.start',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v1/file-manager/uploads/batches' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.batches.start',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/up' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'generated::P1N1wwk0GPoQfQcz',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.create',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder/store' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder/ads' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.asd',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.create',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/store' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/image-rendition' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.image_rendition',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.3/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.create',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.3/store' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.3/image-rendition' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.image_rendition',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.3/form/editor-draft' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.form.editor_draft',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.3/datasets' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.datasets.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.datasets.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/arunika' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.arunika_themes',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/arunika/v1' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.arunika_themes.v1',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/arunika/v1/gemini' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.arunika_themes.v1.gemini',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/setup' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.setup',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/setup/success' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.setup_success',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/setup/process' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.setup.process',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/testing/benchmark-db' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.testing.benchmark',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.create',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/store' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/image-rendition' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.image_rendition',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/compiled-native/automatic/analyze' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.compiled_native.automatic_analyze',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/form/editor-draft' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.form.editor_draft',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/pagebuilder-elementor/v2.4/datasets' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.datasets.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.datasets.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/admin/file-manager-v2' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/bootstrap' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.bootstrap',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/profiles' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.profiles.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/settings' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.settings.show',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.settings.save',
          ),
          1 => NULL,
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/settings/test' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.settings.test',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.browse',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.rename',
          ),
          1 => NULL,
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.delete',
          ),
          1 => NULL,
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/folders' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.folders.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.folders.create',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/details' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.details',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/upload' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.upload',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/move' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.move',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/star' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.star',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/delete-preview' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.delete_preview',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/delete-batch' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.delete_many',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/preview' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.preview',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/assets/download' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.assets.download',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/uploads' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.start',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/api/v2/file-manager/uploads/batches' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.batches.start',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/home' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.homepage',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/home/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.homepage.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/article' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.article',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/article/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.article.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'generated::IAnmDHA0EXz6Wl1Q',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
            'POST' => 2,
            'PUT' => 3,
            'PATCH' => 4,
            'DELETE' => 5,
            'OPTIONS' => 6,
            'QUERY' => 7,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/login' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'login',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
            'POST' => 2,
            'PUT' => 3,
            'PATCH' => 4,
            'DELETE' => 5,
            'OPTIONS' => 6,
            'QUERY' => 7,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/login' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.login',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.login.authenticate',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/signup' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.signup',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.signup.process',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/logout' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.logout',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/logout_sso' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.logout.sso',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/forgotpassword' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.forgotpassword',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.forgotpassword.process',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/recoveryaccount' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.resetpassword',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.resetpassword.process',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/auth/checkdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.auth.user.checkdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/dashboard' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.dashboard',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/dashboard/menu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.dashboard.menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/dashboard/setverticalsidebarmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.dashboard.setVerticalSidebarMenuCollapse',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/dashboard/removeverticalsidebarmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.dashboard.removeVerticalSidebarMenuCollapse',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/dashboard/getisverticalsidebarmenuCollapse' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.dashboard.getIsVerticalSidebarMenuCollapse',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/account' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/account/update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account.update2',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/account/general' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account.general',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/account/profilepicture' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account.profilePicture',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.account.updateProfilePicture',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/profile' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.profile',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/templates' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.templates',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.templates.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/add' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.add',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/create/category' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.store.category',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/update/category/submit' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.update.category',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/bulk_update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.bulk_update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_article/listdata/category' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.listdata.category',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_coverimage' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_coverimage/add' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.add',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_coverimage/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_coverimage/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/add' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.add',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/update/category' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.update.category',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/bulk_update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.bulk_update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/listdata/category' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.listdata.category',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/manage_event/create/category' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.store.category',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/event' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/event/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/event/registrations' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.registrations',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/notification' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.notification',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/notification/empty' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.notification.empty',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/notification/filled' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.notification.filled',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/notification/testing' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.notification.testing_page',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/storage' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage.create',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/header-navigation' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.header_navigation',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.header_navigation.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/header-navigation/preview-data' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.header_navigation.preview_data',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/config' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/config/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/config/listdata/fonts' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.listdata.fonts',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/config/listdata/filefonts' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.listdata.filefonts',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/config/testurl' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.testurl',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.category_menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.parent_menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/create_submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.create_submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/delete_submenu_detail' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.delete_submenu_detail',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/update_parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.update_parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/delete_parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.delete_parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/update_categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.update_categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/delete_categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.delete_categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/roles' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.roles',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/parentmenuforsubmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.parentmenuforsubmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/categorymenuforparentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.categorymenuforparentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/routes' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.routelist',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/listdata/permissions' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.permissionlist',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/getversionmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.getVersionMenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/checkparentmenulink' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.checkParentMenuLink',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/be/checksubmenulink' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.checkSubmenuLink',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.category_menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.parent_menu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/create_submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.create_submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/delete_submenu_detail' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.delete_submenu_detail',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/update_parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.update_parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/update_parentmenu/dropdown' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.update_parentmenu.dropdown',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/delete_parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.delete_parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/update_categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.update_categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/delete_categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.delete_categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/roles' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.roles',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/categorymenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.categorymenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/parentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/parentmenuforsubmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenuforsubmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/categorymenuforparentmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.categorymenuforparentmenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/submenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.submenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/routes' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.routelist',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/listdata/permissions' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.permissionlist',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/getversionmenu' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.getVersionMenu',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/checkparentmenulink' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.checkParentMenuLink',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/menu/fe/checksubmenulink' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.checkSubmenuLink',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role/create/v2' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.createV2',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/roleV2' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.storeV2',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.list',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role/listdatapermission' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.listpermission',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role/listdatapermissionv2' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.listpermissionv2',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/role/test' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.test',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/permission' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/permission/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission.list',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/bulk_update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.bulk_update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.list',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/getdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.getdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/checkdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.checkdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/user/checkdataforupdate' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.checkdataforupdate',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp/update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp/update/service' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.update.service',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp/detailsetdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.detaildata.setservice',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/smtp/testing' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.testing',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/untranslated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.untranslated',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/translated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.translated',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/update/untranslated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.update.untranslated',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/update/translated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.update.translated',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/listdata' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.listdata',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/listdata/untranslated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.listdata.untranslated',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/listdata/translated' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.listdata.translated',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/language/getlanguage' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.getlanguage',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/appearance' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/appearance/update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/appearance/image' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance.image.upload',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance.image.remove',
          ),
          1 => NULL,
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/themes' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.themes',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/awesome_admin/themes/update' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.themes.update',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/workflow' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.index',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.store',
          ),
          1 => NULL,
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/workflow/data' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.data',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/workflow/create' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.create',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/broadcasting/auth' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'generated::2yDEKaRpq3NAX2Q8',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'POST' => 1,
            'HEAD' => 2,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/_scramble/dev-tools/devtools.js' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'scramble.dev-tools.asset',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/docs/api' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'scramble.docs.ui',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      '/docs/api.json' => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'scramble.docs.document',
          ),
          1 => NULL,
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
    ),
    2 => 
    array (
      0 => '{^(?|/a(?|pi/v(?|1/(?|notification/([0-9]+)/read(*:50)|article/([^/]++)(*:73)|event/(?|occurrences/(?|([0-9]+)(*:112)|([0-9]+)/register(*:137)|([0-9]+)/cancel(*:160))|([^/]++)(*:177))|manage_(?|article/(?|categories/([0-9]+)(?|(*:229))|([0-9]+)(?|(*:249)))|event/(?|categories/([0-9]+)(?|(*:290))|registrations/([0-9]+)/attendance(*:332)|([^/]++)(?|/(?|registrations(*:368)|occurrences(?|(*:390)|/(?|([0-9]+)(*:410)|([0-9]+)/cancel(*:433)|([0-9]+)(*:449))))|(*:460)))|coverimage/([0-9]+)(?|(*:492)))|workflow/(?|([0-9]+)(?|(*:525))|([0-9]+)/publish(*:550)|([0-9]+)/duplicate(*:576)|([0-9]+)/archive(*:600)|([0-9]+)/simulate(*:625)|([0-9]+)/runs(*:646))|file\\-manager/uploads/(?|batches/([\\da-fA-F]{8}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{12})/complete(*:769)|([^/]++)(?|/c(?|hunks/([0-9]+)(*:807)|omplete(*:822))|(*:831))))|2/file\\-manager/uploads/(?|batches/([\\da-fA-F]{8}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{12})/complete(*:958)|([^/]++)(?|/c(?|hunks/([0-9]+)(*:996)|omplete(*:1011))|(*:1021))))|rticle/([^/]++)(?|/unlock(*:1058)|(*:1067))|ssets/css/shared/(extending-css-bootstrap-5|phoenix-cms|theme-responsive-typography)\\.css(*:1166)|wesome_admin/(?|s(?|torage/([^/]++)(?|(*:1213)|/(?|test(*:1230)|activate(*:1247))|(*:1257))|mtp/(?|edit/([^/]++)(*:1287)|de(?|lete/([^/]++)(*:1314)|taildata/([^/]++)(*:1340))))|config/l(?|ogo/([A-Za-z0-9._-]+)(*:1384)|istdata/filefont(?|s/([^/]++)(*:1422)|preview/([^/]++)(*:1447)))|menu/(?|be/(?|submenu/detail/([^/]++)(*:1495)|update_submenu(?|/([^/]++)(*:1530)|_detail/([^/]++)(*:1555))|delete_submenu/([^/]++)(*:1588)|listdata/submenu/detail/([^/]++)(*:1629))|fe/(?|submenu/detail/([^/]++)(*:1668)|update_submenu(?|/([^/]++)(*:1703)|_detail/([^/]++)(*:1728))|delete_submenu/([^/]++)(*:1761)|listdata/(?|parentmenu/dropdown/([^/]++)(*:1810)|submenu/detail/([^/]++)(*:1842))))|role/(?|edit(?|/(?|v2/([^/]++)(*:1884)|([^/]++)(*:1901))|V2/([^/]++)(*:1922))|de(?|lete/(?|([^/]++)(*:1953)|v2/([^/]++)(*:1973))|taildata/([^/]++)(*:2000)))|permission/(?|edit/([^/]++)(*:2038)|de(?|lete/([^/]++)(*:2065)|taildata/([^/]++)(*:2091)))|user/(?|edit/([^/]++)(*:2123)|de(?|lete/([^/]++)(*:2150)|taildata/([^/]++)(*:2176)))|language/setlanguage/([^/]++)(*:2216)|appearance/(?|pagethemesetting/([^/]++)(*:2264)|listdata/pagetheme/([^/]++)(*:2300))))|/page(?|builder(?|/(?|edit/([^/]++)(*:2347)|update/([^/]++)(*:2371)|data/([^/]++)(*:2393))|\\-elementor/(?|edit/([^/]++)(*:2431)|update/([^/]++)(*:2455)|data/([^/]++)(*:2477)|preview/([^/]++)(*:2502)|form/([^/]++)/([^/]++)(*:2533)|v2\\.(?|3/(?|edit/([^/]++)(*:2567)|update/([^/]++)(*:2591)|data(?|/([^/]++)(*:2616)|sets/([^/]++)(?|(*:2641)))|preview/([^/]++)(*:2668)|form/([^/]++)/([^/]++)(*:2699))|4/(?|module\\-assets/([a-z][a-z0-9_]*)/((?:definition|runtime)\\.js|(?:canvas|settings)\\.vue|styles\\.css)(*:2812)|shared\\-assets/([a-z][a-z0-9-]*\\.vue)(*:2858)|edit/([^/]++)(*:2880)|update/([^/]++)(*:2904)|data(?|/([^/]++)(*:2929)|sets/([^/]++)(?|(*:2954)))|preview/([^/]++)(*:2981)|form/([^/]++)/([^/]++)(*:3012)))))|s/([^/]++)(*:3035))|/storage/(?|filemanager_v2(?:/(.*))?(*:3081)|(.*)(*:3094))|/manage_(?|article/(?|templates/preview/([^/]++)/([^/]++)(*:3161)|edit/([^/]++)(*:3183)|update/([^/]++)(*:3207)|de(?|lete/(?|([^/]++)(*:3237)|category/([^/]++)(*:3263))|taildata/(?|([^/]++)(*:3293)|category/([^/]++)(*:3319)))|checkdata/category/([^/]++)(*:3357))|coverimage/(?|edit/([^/]++)(*:3394)|update/([^/]++)(*:3418)|de(?|lete(?|/([^/]++)(*:3448)|_single_data/([^/]++)(*:3478))|taildata/([^/]++)(*:3505)))|event/(?|edit/([^/]++)(*:3538)|update/([^/]++)(*:3562)|de(?|lete/(?|([^/]++)(*:3592)|category/([^/]++)(*:3618))|taildata/([^/]++)(*:3645))|occurrences/([^/]++)(?|(*:3678)|/([^/]++)(?|(*:3699)|/(?|cancel(*:3718)|delete(*:3733))))|registrations/([^/]++)(?|(*:3770)|/attendance(*:3790))))|/event/(?|occurrence/([^/]++)(?|(*:3834)|/(?|register(*:3855)|cancel(*:3870)))|([^/]++)(*:3889))|/workflow/(?|([0-9]+)/edit(*:3925)|([0-9]+)(*:3942)|([0-9]+)/publish(*:3967)|([0-9]+)/duplicate(*:3994)|([0-9]+)/archive(*:4019)|([0-9]+)/simulate(*:4045)|([0-9]+)/runs(*:4067)))/?$}sDu',
    ),
    3 => 
    array (
      50 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.notification.read',
          ),
          1 => 
          array (
            0 => 'id',
          ),
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      73 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.article.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      112 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.occurrences.show',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      137 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.occurrences.register',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      160 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.occurrences.cancel',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      177 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.event.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      229 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.categories.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.categories.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.categories.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      249 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_article.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      290 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.categories.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.categories.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      332 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.registrations.attendance',
          ),
          1 => 
          array (
            0 => 'registrationId',
          ),
          2 => 
          array (
            'PATCH' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      368 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.registrations.index',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      390 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.occurrences.index',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.occurrences.store',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      410 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.occurrences.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      433 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.occurrences.cancel',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      449 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.occurrences.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      460 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_event.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      492 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_coverimage.show',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_coverimage.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        2 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.manage_coverimage.destroy',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      525 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.show',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.update',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      550 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.publish',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      576 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.duplicate',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      600 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.archive',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      625 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.simulate',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      646 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.workflow.runs',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      769 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.batches.complete',
          ),
          1 => 
          array (
            0 => 'batch',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      807 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.chunk',
          ),
          1 => 
          array (
            0 => 'upload',
            1 => 'part',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      822 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.complete',
          ),
          1 => 
          array (
            0 => 'upload',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      831 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'api.v1.file_manager.uploads.cancel',
          ),
          1 => 
          array (
            0 => 'upload',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      958 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.batches.complete',
          ),
          1 => 
          array (
            0 => 'batch',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      996 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.chunk',
          ),
          1 => 
          array (
            0 => 'upload',
            1 => 'part',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1011 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.complete',
          ),
          1 => 
          array (
            0 => 'upload',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      1021 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.uploads.cancel',
          ),
          1 => 
          array (
            0 => 'upload',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1058 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.article.unlock',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      1067 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.article.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1166 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'generated::gLRokgDfcgVnOOEm',
          ),
          1 => 
          array (
            0 => 'stylesheet',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      1213 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage.update',
          ),
          1 => 
          array (
            0 => 'profile',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1230 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage.test',
          ),
          1 => 
          array (
            0 => 'profile',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      1247 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage.activate',
          ),
          1 => 
          array (
            0 => 'profile',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      1257 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.storage.remove',
          ),
          1 => 
          array (
            0 => 'profile',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1287 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1314 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1340 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.smtp.detaildata',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1384 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.logo',
          ),
          1 => 
          array (
            0 => 'fileName',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1422 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.listdata.filefontsbyslug',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1447 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.config.listdata.filefontpreview',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1495 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.submenu.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1530 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.update_submenu',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1555 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.update_submenu_detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1588 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.delete_submenu',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1629 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.be.listdata.submenu.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1668 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.submenu.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1703 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.update_submenu',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1728 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.update_submenu_detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1761 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.delete_submenu',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1810 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenu.dropdown',
          ),
          1 => 
          array (
            0 => 'parentCode',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1842 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.menu.fe.listdata.submenu.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1884 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.editV2',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1901 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1922 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.updateV2',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1953 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      1973 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.deleteV2',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2000 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.role.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2038 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2065 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2091 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.permission.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2123 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2150 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2176 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.user.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2216 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.language.setlanguage',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2264 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance.listdata.pagethemesetting',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2300 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.admin.awesome_admin.appearance.listdata.pagetheme',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2347 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2371 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2393 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder.data',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2431 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2455 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2477 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.data',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2502 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.preview',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2533 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor.form.submit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'nodeId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2567 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2591 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2616 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.data',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2641 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.datasets.update',
          ),
          1 => 
          array (
            0 => 'datasetId',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.datasets.destroy',
          ),
          1 => 
          array (
            0 => 'datasetId',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2668 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.preview',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2699 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v23.form.submit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'nodeId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2812 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.module_asset',
          ),
          1 => 
          array (
            0 => 'type',
            1 => 'assetFile',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2858 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.shared_asset',
          ),
          1 => 
          array (
            0 => 'assetFile',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2880 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2904 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2929 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.data',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2954 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.datasets.update',
          ),
          1 => 
          array (
            0 => 'datasetId',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.datasets.destroy',
          ),
          1 => 
          array (
            0 => 'datasetId',
          ),
          2 => 
          array (
            'DELETE' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      2981 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.preview',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3012 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.pagebuilder_elementor_v24.form.submit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'nodeId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3035 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.public.pagebuilder_elementor_v23.show',
          ),
          1 => 
          array (
            0 => 'uri',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3081 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'filemanager_v2.storage_guard',
            'path' => NULL,
          ),
          1 => 
          array (
            0 => 'path',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
            'POST' => 2,
            'PUT' => 3,
            'PATCH' => 4,
            'DELETE' => 5,
            'OPTIONS' => 6,
            'QUERY' => 7,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3094 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'generated::3XqtxLJF4wgrFY1p',
          ),
          1 => 
          array (
            0 => 'path',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3161 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.templates.preview',
          ),
          1 => 
          array (
            0 => 'surface',
            1 => 'template',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3183 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3207 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3237 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3263 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.delete.category',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3293 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.detaildata',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3319 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.detaildata.category',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3357 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_article.checkdata.category',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3394 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3418 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3448 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3478 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.delete.singledata',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3505 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_coverimage.detaildata',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3538 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.edit',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3562 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3592 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3618 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.delete.category',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3645 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.detaildata',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3678 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.occurrences',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
        1 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.occurrences.store',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3699 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.occurrences.update',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3718 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.occurrences.cancel',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3733 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.occurrences.delete',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
            1 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3770 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.registrations',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3790 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.manage_event.registrations.attendance',
          ),
          1 => 
          array (
            0 => 'registrationId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3834 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.occurrence',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3855 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.occurrence.register',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3870 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.occurrence.cancel',
          ),
          1 => 
          array (
            0 => 'occurrenceId',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3889 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.event.detail',
          ),
          1 => 
          array (
            0 => 'idOrSlug',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3925 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.edit',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3942 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.update',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'PUT' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => true,
          6 => NULL,
        ),
      ),
      3967 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.publish',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      3994 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.duplicate',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      4019 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.archive',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      4045 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.simulate',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'POST' => 0,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
      ),
      4067 => 
      array (
        0 => 
        array (
          0 => 
          array (
            '_route' => 'cms.core.workflow.runs',
          ),
          1 => 
          array (
            0 => 'workflow',
          ),
          2 => 
          array (
            'GET' => 0,
            'HEAD' => 1,
          ),
          3 => NULL,
          4 => false,
          5 => false,
          6 => NULL,
        ),
        1 => 
        array (
          0 => NULL,
          1 => NULL,
          2 => NULL,
          3 => NULL,
          4 => false,
          5 => false,
          6 => 0,
        ),
      ),
    ),
    4 => NULL,
  ),
  'attributes' => 
  array (
    'passport.token' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'oauth/token',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'throttle',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\AccessTokenController@issueToken',
        'as' => 'passport.token',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\AccessTokenController@issueToken',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.authorizations.authorize' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'oauth/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\AuthorizationController@authorize',
        'as' => 'passport.authorizations.authorize',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\AuthorizationController@authorize',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.device' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'oauth/device',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\DeviceUserCodeController@__invoke',
        'as' => 'passport.device',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\DeviceUserCodeController',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.device.code' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'oauth/device/code',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'throttle',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\DeviceCodeController@__invoke',
        'as' => 'passport.device.code',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\DeviceCodeController',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.token.refresh' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'oauth/token/refresh',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\TransientTokenController@refresh',
        'as' => 'passport.token.refresh',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\TransientTokenController@refresh',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.authorizations.approve' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'oauth/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\ApproveAuthorizationController@approve',
        'as' => 'passport.authorizations.approve',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\ApproveAuthorizationController@approve',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.authorizations.deny' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'oauth/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\DenyAuthorizationController@deny',
        'as' => 'passport.authorizations.deny',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\DenyAuthorizationController@deny',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.device.authorizations.authorize' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'oauth/device/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\DeviceAuthorizationController@__invoke',
        'as' => 'passport.device.authorizations.authorize',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\DeviceAuthorizationController',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.device.authorizations.approve' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'oauth/device/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\ApproveDeviceAuthorizationController@__invoke',
        'as' => 'passport.device.authorizations.approve',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\ApproveDeviceAuthorizationController',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'passport.device.authorizations.deny' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'oauth/device/authorize',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth:web',
        ),
        'uses' => 'Laravel\\Passport\\Http\\Controllers\\DenyDeviceAuthorizationController@__invoke',
        'as' => 'passport.device.authorizations.deny',
        'controller' => 'Laravel\\Passport\\Http\\Controllers\\DenyDeviceAuthorizationController',
        'namespace' => 'Laravel\\Passport\\Http\\Controllers',
        'prefix' => 'oauth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'ignition.healthCheck' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => '_ignition/health-check',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'Spatie\\LaravelIgnition\\Http\\Middleware\\RunnableSolutionsEnabled',
        ),
        'uses' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\HealthCheckController@__invoke',
        'controller' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\HealthCheckController',
        'as' => 'ignition.healthCheck',
        'namespace' => NULL,
        'prefix' => '_ignition',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'ignition.executeSolution' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => '_ignition/execute-solution',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'Spatie\\LaravelIgnition\\Http\\Middleware\\RunnableSolutionsEnabled',
        ),
        'uses' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\ExecuteSolutionController@__invoke',
        'controller' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\ExecuteSolutionController',
        'as' => 'ignition.executeSolution',
        'namespace' => NULL,
        'prefix' => '_ignition',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'ignition.updateConfig' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => '_ignition/update-config',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'Spatie\\LaravelIgnition\\Http\\Middleware\\RunnableSolutionsEnabled',
        ),
        'uses' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\UpdateConfigController@__invoke',
        'controller' => 'Spatie\\LaravelIgnition\\Http\\Controllers\\UpdateConfigController',
        'as' => 'ignition.updateConfig',
        'namespace' => NULL,
        'prefix' => '_ignition',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.auth.login' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/auth/login',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'guest',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\Auth\\Auth_Controller@authenticate',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\Auth\\Auth_Controller@authenticate',
        'as' => 'api.v1.auth.login',
        'namespace' => 'App\\Http\\Controllers\\Api\\v1',
        'prefix' => 'api/v1/auth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.auth.signup' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/auth/signup',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'guest',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\Auth\\Auth_Controller@signupProcess',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\Auth\\Auth_Controller@signupProcess',
        'as' => 'api.v1.auth.signup',
        'namespace' => 'App\\Http\\Controllers\\Api\\v1',
        'prefix' => 'api/v1/auth',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.cms.core.testing.benchmark' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/testing/benchmark-db',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'guest',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\Testing\\Testing_Controller@benchmark',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\Testing\\Testing_Controller@benchmark',
        'as' => 'api.v1.cms.core.testing.benchmark',
        'namespace' => 'App\\Http\\Controllers\\Api\\v1',
        'prefix' => 'api/v1/testing',
        'where' => 
        array (
        ),
        'excluded_middleware' => 
        array (
          0 => 'throttle:api',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.cms.core.testing.benchmark2' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/testing/benchmark-db2',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'guest',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\Testing\\Testing_Controller@benchmark2',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\Testing\\Testing_Controller@benchmark2',
        'as' => 'api.v1.cms.core.testing.benchmark2',
        'namespace' => 'App\\Http\\Controllers\\Api\\v1',
        'prefix' => 'api/v1/testing',
        'where' => 
        array (
        ),
        'excluded_middleware' => 
        array (
          0 => 'throttle:api',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.account.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/account',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AccountController@show',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AccountController@show',
        'as' => 'api.v1.account.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.account.update' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/account',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AccountController@update',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AccountController@update',
        'as' => 'api.v1.account.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.dashboard.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/dashboard',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:263:"static function () {
    $menu = match (\\site_config()?->management_menu) {
        \'v1\' => \\get_menus_with_category_v1(),
        \'v2\' => \\get_menus_with_category_v2(),
        default => [],
    };

    return \\response()->json([\'data\' => [\'menu\' => $menu]]);
}";s:5:"scope";s:37:"Illuminate\\Routing\\RouteFileRegistrar";s:4:"this";N;s:4:"self";s:32:"00000000000009340000000000000000";}}',
        'as' => 'api.v1.dashboard.index',
        'namespace' => NULL,
        'prefix' => 'api/v1',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.notification.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/notification',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\NotificationController@index',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\NotificationController@index',
        'as' => 'api.v1.notification.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.notification.read' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/notification/{id}/read',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\NotificationController@markRead',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\NotificationController@markRead',
        'as' => 'api.v1.notification.read',
        'namespace' => NULL,
        'prefix' => 'api/v1/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'id' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.article.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/article',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@listData',
        'as' => 'api.v1.article.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.article.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/article/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\PublicArticleController@show',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\PublicArticleController@show',
        'as' => 'api.v1.article.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/event',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@listData',
        'as' => 'api.v1.event.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.registrations.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/event/registrations',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@registrations',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@registrations',
        'as' => 'api.v1.event.registrations.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.occurrences.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/event/occurrences/{occurrenceId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@occurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@occurrence',
        'as' => 'api.v1.event.occurrences.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.occurrences.register' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/event/occurrences/{occurrenceId}/register',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@register',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@register',
        'as' => 'api.v1.event.occurrences.register',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.occurrences.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/event/occurrences/{occurrenceId}/cancel',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@cancel',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@cancel',
        'as' => 'api.v1.event.occurrences.cancel',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.event.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/event/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@detailData',
        'as' => 'api.v1.event.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listData',
        'as' => 'api.v1.manage_article.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_article',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,add data',
          4 => 'App\\Http\\Middleware\\ApiArticlePayload',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@store',
        'as' => 'api.v1.manage_article.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.bulk_update' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/manage_article/bulk',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@bulk_update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@bulk_update',
        'as' => 'api.v1.manage_article.bulk_update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.statuses' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article/statuses',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data',
        ),
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller',
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:111:"static fn () => \\response()->json([\'data\' => \\App\\Models\\Article\\Article_Status::where(\'is_active\', 0)->get()])";s:5:"scope";s:37:"Illuminate\\Routing\\RouteFileRegistrar";s:4:"this";N;s:4:"self";s:32:"000000000000094b0000000000000000";}}',
        'as' => 'api.v1.manage_article.statuses',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.categories.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article/categories',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listCategories',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listCategories',
        'as' => 'api.v1.manage_article.categories.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.categories.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_article/categories',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@storeCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@storeCategory',
        'as' => 'api.v1.manage_article.categories.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.categories.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article/categories/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailDataCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailDataCategory',
        'as' => 'api.v1.manage_article.categories.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.categories.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_article/categories/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@updateCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@updateCategory',
        'as' => 'api.v1.manage_article.categories.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.categories.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_article/categories/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@deleteCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@deleteCategory',
        'as' => 'api.v1.manage_article.categories.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.templates.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article/templates',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@settings',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@settings',
        'as' => 'api.v1.manage_article.templates.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.templates.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_article/templates',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@update',
        'as' => 'api.v1.manage_article.templates.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_article/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,read data,App\\Models\\Article\\Article',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailData',
        'as' => 'api.v1.manage_article.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_article/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,edit data,App\\Models\\Article\\Article',
          4 => 'App\\Http\\Middleware\\ApiArticlePayload',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@update',
        'as' => 'api.v1.manage_article.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_article.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_article/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_article,delete data,App\\Models\\Article\\Article',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@delete',
        'as' => 'api.v1.manage_article.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_event',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listData',
        'as' => 'api.v1.manage_event.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_event',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@store',
        'as' => 'api.v1.manage_event.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.bulk_update' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/manage_event/bulk',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@bulkUpdate',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@bulkUpdate',
        'as' => 'api.v1.manage_event.bulk_update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.categories.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_event/categories',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listCategories',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listCategories',
        'as' => 'api.v1.manage_event.categories.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.categories.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_event/categories',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeCategory',
        'as' => 'api.v1.manage_event.categories.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.categories.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_event/categories/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateCategory',
        'as' => 'api.v1.manage_event.categories.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.categories.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_event/categories/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteCategory',
        'as' => 'api.v1.manage_event.categories.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.registrations.attendance' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/manage_event/registrations/{registrationId}/attendance',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@markAttendance',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@markAttendance',
        'as' => 'api.v1.manage_event.registrations.attendance',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'registrationId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.registrations.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/registrations',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@registrations',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@registrations',
        'as' => 'api.v1.manage_event.registrations.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.occurrences.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/occurrences',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listOccurrences',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listOccurrences',
        'as' => 'api.v1.manage_event.occurrences.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.occurrences.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/occurrences',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeOccurrence',
        'as' => 'api.v1.manage_event.occurrences.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.occurrences.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/occurrences/{occurrenceId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateOccurrence',
        'as' => 'api.v1.manage_event.occurrences.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.occurrences.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/occurrences/{occurrenceId}/cancel',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@cancelOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@cancelOccurrence',
        'as' => 'api.v1.manage_event.occurrences.cancel',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.occurrences.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}/occurrences/{occurrenceId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteOccurrence',
        'as' => 'api.v1.manage_event.occurrences.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'occurrenceId' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@detailData',
        'as' => 'api.v1.manage_event.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@update',
        'as' => 'api.v1.manage_event.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_event.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_event/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_event,delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@delete',
        'as' => 'api.v1.manage_event.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_coverimage.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_coverimage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_coverimage,read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@listData',
        'as' => 'api.v1.manage_coverimage.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_coverimage.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/manage_coverimage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_coverimage,add data',
          4 => 'App\\Http\\Middleware\\ApiCoverImagePayload',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@store',
        'as' => 'api.v1.manage_coverimage.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_coverimage.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/manage_coverimage/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_coverimage,read data,App\\Models\\CoverImage\\CoverImage',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@detailData',
        'as' => 'api.v1.manage_coverimage.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_coverimage.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/manage_coverimage/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_coverimage,edit data,App\\Models\\CoverImage\\CoverImage',
          4 => 'App\\Http\\Middleware\\ApiCoverImagePayload',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@update',
        'as' => 'api.v1.manage_coverimage.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.manage_coverimage.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/manage_coverimage/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\ApiMenuPermission:manage_coverimage,delete data,App\\Models\\CoverImage\\CoverImage',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@delete',
        'as' => 'api.v1.manage_coverimage.destroy',
        'namespace' => NULL,
        'prefix' => 'api/v1/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'idOrSlug' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/workflow',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@data',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@data',
        'as' => 'api.v1.workflow.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/workflow',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@store',
        'as' => 'api.v1.workflow.store',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/workflow/{workflow}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@show',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@show',
        'as' => 'api.v1.workflow.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/workflow/{workflow}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@update',
        'as' => 'api.v1.workflow.update',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.publish' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/workflow/{workflow}/publish',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@publish',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@publish',
        'as' => 'api.v1.workflow.publish',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.duplicate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/workflow/{workflow}/duplicate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@duplicate',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@duplicate',
        'as' => 'api.v1.workflow.duplicate',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.archive' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/workflow/{workflow}/archive',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@archive',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@archive',
        'as' => 'api.v1.workflow.archive',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.simulate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/workflow/{workflow}/simulate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@simulate',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@simulate',
        'as' => 'api.v1.workflow.simulate',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.workflow.runs' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/workflow/{workflow}/runs',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@runs',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@runs',
        'as' => 'api.v1.workflow.runs',
        'namespace' => NULL,
        'prefix' => 'api/v1/workflow',
        'where' => 
        array (
          'workflow' => '[0-9]+',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.config.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/config',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@config',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@config',
        'as' => 'api.v1.awesome_admin.config.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.themes.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/themes',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@themes',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@themes',
        'as' => 'api.v1.awesome_admin.themes.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.smtp.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/smtp',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@smtp',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@smtp',
        'as' => 'api.v1.awesome_admin.smtp.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.header_navigation.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/header-navigation',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@headerNavigation',
        'controller' => 'App\\Http\\Controllers\\Api\\v1\\AdminDataController@headerNavigation',
        'as' => 'api.v1.awesome_admin.header_navigation.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.users.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/users',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@listData',
        'as' => 'api.v1.awesome_admin.users.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.roles.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/roles',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listData',
        'as' => 'api.v1.awesome_admin.roles.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.permissions.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/permissions',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@listData',
        'as' => 'api.v1.awesome_admin.permissions.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.languages.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/languages',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listData',
        'as' => 'api.v1.awesome_admin.languages.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.menus.backend' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/menus/backend',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:63:"static fn () => \\response()->json([\'data\' => \\get_all_menus()])";s:5:"scope";s:37:"Illuminate\\Routing\\RouteFileRegistrar";s:4:"this";N;s:4:"self";s:32:"000000000000097e0000000000000000";}}',
        'as' => 'api.v1.awesome_admin.menus.backend',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.awesome_admin.menus.frontend' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/awesome_admin/menus/frontend',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:88:"static fn () => \\response()->json([\'data\' => \\App\\Support\\FrontendMenuBuilder::items()])";s:5:"scope";s:37:"Illuminate\\Routing\\RouteFileRegistrar";s:4:"this";N;s:4:"self";s:32:"00000000000009800000000000000000";}}',
        'as' => 'api.v1.awesome_admin.menus.frontend',
        'namespace' => NULL,
        'prefix' => 'api/v1/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.bootstrap' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/bootstrap',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@bootstrap',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@bootstrap',
        'as' => 'api.v1.file_manager.bootstrap',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.profiles.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/profiles',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@profiles',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@profiles',
        'as' => 'api.v1.file_manager.profiles.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.settings.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/settings',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@settings',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@settings',
        'as' => 'api.v1.file_manager.settings.show',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.settings.save' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v1/file-manager/settings',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@saveSettings',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@saveSettings',
        'as' => 'api.v1.file_manager.settings.save',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.settings.test' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/settings/test',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
          3 => 'Spatie\\Permission\\Middleware\\RoleMiddleware:Super Admin|Administrator,api',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@testSettingsConnection',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@testSettingsConnection',
        'as' => 'api.v1.file_manager.settings.test',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.browse' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@browse',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@browse',
        'as' => 'api.v1.file_manager.assets.browse',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.folders.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/folders',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@folders',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@folders',
        'as' => 'api.v1.file_manager.folders.index',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.details' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/assets/details',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@details',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@details',
        'as' => 'api.v1.file_manager.assets.details',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.rename' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v1/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@rename',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@rename',
        'as' => 'api.v1.file_manager.assets.rename',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.folders.create' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/folders',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@createFolder',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@createFolder',
        'as' => 'api.v1.file_manager.folders.create',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.upload' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/assets/upload',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@upload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@upload',
        'as' => 'api.v1.file_manager.assets.upload',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.move' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/assets/move',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@move',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@move',
        'as' => 'api.v1.file_manager.assets.move',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.star' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/assets/star',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@toggleStar',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@toggleStar',
        'as' => 'api.v1.file_manager.assets.star',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.delete' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@delete',
        'as' => 'api.v1.file_manager.assets.delete',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.delete_preview' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/assets/delete-preview',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deletePreview',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deletePreview',
        'as' => 'api.v1.file_manager.assets.delete_preview',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.delete_many' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/assets/delete-batch',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deleteMany',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deleteMany',
        'as' => 'api.v1.file_manager.assets.delete_many',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/assets/preview',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@preview',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@preview',
        'as' => 'api.v1.file_manager.assets.preview',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.assets.download' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v1/file-manager/assets/download',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@download',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@download',
        'as' => 'api.v1.file_manager.assets.download',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.start' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/uploads',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@startUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@startUpload',
        'as' => 'api.v1.file_manager.uploads.start',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.batches.start' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/uploads/batches',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@beginFolderUploadBatch',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@beginFolderUploadBatch',
        'as' => 'api.v1.file_manager.uploads.batches.start',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.batches.complete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/uploads/batches/{batch}/complete',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeFolderUploadBatch',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeFolderUploadBatch',
        'as' => 'api.v1.file_manager.uploads.batches.complete',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'batch' => '[\\da-fA-F]{8}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{12}',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.chunk' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/uploads/{upload}/chunks/{part}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@uploadChunk',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@uploadChunk',
        'as' => 'api.v1.file_manager.uploads.chunk',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'part' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.complete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v1/file-manager/uploads/{upload}/complete',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeUpload',
        'as' => 'api.v1.file_manager.uploads.complete',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'api.v1.file_manager.uploads.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v1/file-manager/uploads/{upload}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'api',
          1 => 'App\\Http\\Middleware\\ApiV1Json:api',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@cancelUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@cancelUpload',
        'as' => 'api.v1.file_manager.uploads.cancel',
        'namespace' => NULL,
        'prefix' => 'api/v1/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'generated::P1N1wwk0GPoQfQcz' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'up',
      'action' => 
      array (
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:1139:"function (\\Illuminate\\Http\\Request $request) {
                    $exception = null;

                    try {
                        \\Illuminate\\Support\\Facades\\Event::dispatch(new \\Illuminate\\Foundation\\Events\\DiagnosingHealth);
                    } catch (\\Throwable $e) {
                        if (app()->hasDebugModeEnabled()) {
                            throw $e;
                        }

                        report($e);

                        $exception = $e->getMessage();
                    }

                    $status = $exception ? 500 : 200;

                    if ($request->expectsJson()) {
                        return response()->json([
                            \'status\' => $exception ? \'down\' : \'up\',
                        ], $status);
                    }

                    return response(\\Illuminate\\Support\\Facades\\View::file(\'D:\\\\Laragon\\\\www\\\\laravel-13-phoenix\\\\vendor\\\\laravel\\\\framework\\\\src\\\\Illuminate\\\\Foundation\\\\Configuration\'.\'/../resources/health-up.blade.php\', [
                        \'exception\' => $exception,
                    ]), status: $status);
                }";s:5:"scope";s:54:"Illuminate\\Foundation\\Configuration\\ApplicationBuilder";s:4:"this";N;s:4:"self";s:32:"000000000000092e0000000000000000";}}',
        'as' => 'generated::P1N1wwk0GPoQfQcz',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@index',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.create' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@create',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@create',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.create',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder/store',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@store',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@edit',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.edit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@update',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder/data/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@getData',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@getData',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.data',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder.asd' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder/ads',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@ads',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilder\\PageBuilder_Controller@ads',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder.asd',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.create' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@create',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@create',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.create',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/store',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@store',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@edit',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.edit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@update',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/data/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@getData',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@getData',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.data',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.image_rendition' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/image-rendition',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@imageRendition',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@imageRendition',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.image_rendition',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/preview/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@preview',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@preview',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.preview',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor.form.submit' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/form/{idOrSlug}/{nodeId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'throttle:20,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@submitForm',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementor_Controller@submitForm',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor.form.submit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.create' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@create',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@create',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.create',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/store',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@store',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@edit',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.edit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@update',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/data/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@getData',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@getData',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.data',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.image_rendition' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/image-rendition',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@imageRendition',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@imageRendition',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.image_rendition',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/preview/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@preview',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@preview',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.preview',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.form.editor_draft' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/form/editor-draft',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'throttle:10,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@submitEditorDraftForm',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@submitEditorDraftForm',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.form.editor_draft',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.form.submit' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/form/{idOrSlug}/{nodeId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'throttle:20,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@submitForm',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\PageBuilderElementorV23Controller@submitForm',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.form.submit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.datasets.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/datasets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@index',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.datasets.index',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.datasets.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/datasets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@store',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.datasets.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.datasets.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/datasets/{datasetId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@update',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.datasets.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v23.datasets.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'pagebuilder-elementor/v2.3/datasets/{datasetId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV23\\FormDatasetController@destroy',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.3/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v23.datasets.destroy',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.arunika_themes' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'arunika',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@index',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.arunika_themes',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.arunika_themes.v1' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'arunika/v1',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@index',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.arunika_themes.v1',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.arunika_themes.v1.gemini' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'arunika/v1/gemini',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@gemini',
        'controller' => 'App\\Http\\Controllers\\Web\\Themes\\Themes_Controller@gemini',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.arunika_themes.v1.gemini',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.setup' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'setup',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@index',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.setup',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.setup_success' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'setup/success',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@setup_success',
        'controller' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@setup_success',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.setup_success',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.setup.process' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'setup/process',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@process',
        'controller' => 'App\\Http\\Controllers\\Web\\Setup\\Setup_Controller@process',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.setup.process',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.testing.benchmark' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'testing/benchmark-db',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Testing\\Testing_Controller@benchmark',
        'controller' => 'App\\Http\\Controllers\\Web\\Testing\\Testing_Controller@benchmark',
        'as' => 'cms.core.testing.benchmark',
        'namespace' => 'App\\Http\\Controllers\\Web\\Testing',
        'prefix' => '/testing',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.module_asset' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/module-assets/{type}/{assetFile}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\ModuleAssetController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\ModuleAssetController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.module_asset',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'type' => '[a-z][a-z0-9_]*',
        'assetFile' => '(?:definition|runtime)\\.js|(?:canvas|settings)\\.vue|styles\\.css',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.shared_asset' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/shared-assets/{assetFile}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\SharedAssetController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\SharedAssetController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.shared_asset',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'assetFile' => '[a-z][a-z0-9-]*\\.vue',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.create' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@create',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@create',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.create',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/store',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@store',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@edit',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.edit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@update',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/data/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@getData',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@getData',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.data',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.image_rendition' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/image-rendition',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@imageRendition',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@imageRendition',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.image_rendition',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/preview/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@preview',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@preview',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.preview',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.compiled_native.automatic_analyze' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/compiled-native/automatic/analyze',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@analyzeAutomaticCompiledNative',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@analyzeAutomaticCompiledNative',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.compiled_native.automatic_analyze',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.form.editor_draft' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/form/editor-draft',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'throttle:10,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@submitEditorDraftForm',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@submitEditorDraftForm',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.form.editor_draft',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.form.submit' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/form/{idOrSlug}/{nodeId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'throttle:20,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@submitForm',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\PageBuilderElementorV24Controller@submitForm',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.form.submit',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.datasets.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/datasets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@index',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.datasets.index',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.datasets.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/datasets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@store',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@store',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.datasets.store',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.datasets.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/datasets/{datasetId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@update',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.datasets.update',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.pagebuilder_elementor_v24.datasets.destroy' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'pagebuilder-elementor/v2.4/datasets/{datasetId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementorV24\\FormDatasetController@destroy',
        'namespace' => NULL,
        'prefix' => '/pagebuilder-elementor/v2.4/datasets',
        'where' => 
        array (
        ),
        'as' => 'cms.core.pagebuilder_elementor_v24.datasets.destroy',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.public.pagebuilder_elementor_v23.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'pages/{uri}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementorPublishedPageController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\PageBuilderElementor\\PageBuilderElementorPublishedPageController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.public.pagebuilder_elementor_v23.show',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.storage_guard' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
        2 => 'POST',
        3 => 'PUT',
        4 => 'PATCH',
        5 => 'DELETE',
        6 => 'OPTIONS',
        7 => 'QUERY',
      ),
      'uri' => 'storage/filemanager_v2/{path?}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:39:"static function () {
    \\abort(404);
}";s:5:"scope";s:37:"Illuminate\\Routing\\RouteFileRegistrar";s:4:"this";N;s:4:"self";s:32:"00000000000009bb0000000000000000";}}',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'filemanager_v2.storage_guard',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'path' => '.*',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'admin/file-manager-v2',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\FileManagerV2\\FileManagerV2PageController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\FileManagerV2\\FileManagerV2PageController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'filemanager_v2.index',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.bootstrap' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/bootstrap',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@bootstrap',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@bootstrap',
        'as' => 'filemanager_v2.bootstrap',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.profiles.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/profiles',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@profiles',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@profiles',
        'as' => 'filemanager_v2.profiles.index',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.settings.show' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/settings',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@settings',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@settings',
        'as' => 'filemanager_v2.settings.show',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.settings.save' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'api/v2/file-manager/settings',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@saveSettings',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@saveSettings',
        'as' => 'filemanager_v2.settings.save',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.settings.test' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/settings/test',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@testSettingsConnection',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@testSettingsConnection',
        'as' => 'filemanager_v2.settings.test',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.browse' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@browse',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@browse',
        'as' => 'filemanager_v2.assets.browse',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.folders.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/folders',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@folders',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@folders',
        'as' => 'filemanager_v2.folders.index',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.details' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/assets/details',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@details',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@details',
        'as' => 'filemanager_v2.assets.details',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.rename' => 
    array (
      'methods' => 
      array (
        0 => 'PATCH',
      ),
      'uri' => 'api/v2/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@rename',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@rename',
        'as' => 'filemanager_v2.assets.rename',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.folders.create' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/folders',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@createFolder',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@createFolder',
        'as' => 'filemanager_v2.folders.create',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.upload' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/assets/upload',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@upload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@upload',
        'as' => 'filemanager_v2.assets.upload',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.move' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/assets/move',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@move',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@move',
        'as' => 'filemanager_v2.assets.move',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.star' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/assets/star',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@toggleStar',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@toggleStar',
        'as' => 'filemanager_v2.assets.star',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.delete' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v2/file-manager/assets',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@delete',
        'as' => 'filemanager_v2.assets.delete',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.delete_preview' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/assets/delete-preview',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deletePreview',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deletePreview',
        'as' => 'filemanager_v2.assets.delete_preview',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.delete_many' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/assets/delete-batch',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deleteMany',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@deleteMany',
        'as' => 'filemanager_v2.assets.delete_many',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/assets/preview',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@preview',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@preview',
        'as' => 'filemanager_v2.assets.preview',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.assets.download' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'api/v2/file-manager/assets/download',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@download',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@download',
        'as' => 'filemanager_v2.assets.download',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.start' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/uploads',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@startUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@startUpload',
        'as' => 'filemanager_v2.uploads.start',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.batches.start' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/uploads/batches',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@beginFolderUploadBatch',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@beginFolderUploadBatch',
        'as' => 'filemanager_v2.uploads.batches.start',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.batches.complete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/uploads/batches/{batch}/complete',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeFolderUploadBatch',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeFolderUploadBatch',
        'as' => 'filemanager_v2.uploads.batches.complete',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'batch' => '[\\da-fA-F]{8}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{4}-[\\da-fA-F]{12}',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.chunk' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/uploads/{upload}/chunks/{part}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@uploadChunk',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@uploadChunk',
        'as' => 'filemanager_v2.uploads.chunk',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'part' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.complete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'api/v2/file-manager/uploads/{upload}/complete',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@completeUpload',
        'as' => 'filemanager_v2.uploads.complete',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'filemanager_v2.uploads.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'api/v2/file-manager/uploads/{upload}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@cancelUpload',
        'controller' => 'App\\Http\\Controllers\\Api\\V2\\FileManagerV2Controller@cancelUpload',
        'as' => 'filemanager_v2.uploads.cancel',
        'namespace' => NULL,
        'prefix' => '/api/v2/file-manager',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.homepage' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'home',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Homepage\\Homepage_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Homepage\\Homepage_Controller@index',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.homepage',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.homepage.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'home/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Homepage\\Homepage_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Homepage\\Homepage_Controller@listData',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.homepage.listdata',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.article' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'article',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@index',
        'as' => 'cms.core.article',
        'namespace' => NULL,
        'prefix' => '/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.article.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'article/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@listData',
        'as' => 'cms.core.article.listdata',
        'namespace' => NULL,
        'prefix' => '/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.article.unlock' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'article/{idOrSlug}/unlock',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'throttle:5,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@unlock',
        'controller' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@unlock',
        'as' => 'cms.core.article.unlock',
        'namespace' => NULL,
        'prefix' => '/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.article.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'article/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Article\\ArticleFrontendController@detail',
        'as' => 'cms.core.article.detail',
        'namespace' => NULL,
        'prefix' => '/article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'generated::gLRokgDfcgVnOOEm' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'assets/css/shared/{stylesheet}.css',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\SharedStylesheetController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\SharedStylesheetController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'excluded_middleware' => 
        array (
          0 => 'web',
        ),
        'as' => 'generated::gLRokgDfcgVnOOEm',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'stylesheet' => 'extending-css-bootstrap-5|phoenix-cms|theme-responsive-typography',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'generated::3XqtxLJF4wgrFY1p' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'storage/{path}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\CmsMediaController@__invoke',
        'controller' => 'App\\Http\\Controllers\\Web\\CmsMediaController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'excluded_middleware' => 
        array (
          0 => 'web',
        ),
        'as' => 'generated::3XqtxLJF4wgrFY1p',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'path' => '.*',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'generated::IAnmDHA0EXz6Wl1Q' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
        2 => 'POST',
        3 => 'PUT',
        4 => 'PATCH',
        5 => 'DELETE',
        6 => 'OPTIONS',
        7 => 'QUERY',
      ),
      'uri' => 'auth',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => '\\Illuminate\\Routing\\RedirectController@__invoke',
        'controller' => '\\Illuminate\\Routing\\RedirectController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'generated::IAnmDHA0EXz6Wl1Q',
      ),
      'fallback' => false,
      'defaults' => 
      array (
        'destination' => '/auth/login',
        'status' => 302,
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'login' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
        2 => 'POST',
        3 => 'PUT',
        4 => 'PATCH',
        5 => 'DELETE',
        6 => 'OPTIONS',
        7 => 'QUERY',
      ),
      'uri' => 'login',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => '\\Illuminate\\Routing\\RedirectController@__invoke',
        'controller' => '\\Illuminate\\Routing\\RedirectController',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'login',
      ),
      'fallback' => false,
      'defaults' => 
      array (
        'destination' => '/auth/login',
        'status' => 302,
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => '/',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@login',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@login',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.login' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/login',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@login',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@login',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.login',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.login.authenticate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'auth/login',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@authenticate',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@authenticate',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.login.authenticate',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.signup' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/signup',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@signup',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@signup',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.signup',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.signup.process' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'auth/signup',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@signupProcess',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@signupProcess',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.signup.process',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.logout' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/logout',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@logout',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@logout',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.logout',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.logout.sso' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/logout_sso',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@logoutSSO',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@logoutSSO',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.logout.sso',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.forgotpassword' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/forgotpassword',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@forgotpassword',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@forgotpassword',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.forgotpassword',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.forgotpassword.process' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'auth/forgotpassword',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@forgotpasswordProcess',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@forgotpasswordProcess',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.forgotpassword.process',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.resetpassword' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/recoveryaccount',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@resetpassword',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@resetpassword',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.resetpassword',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.resetpassword.process' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'auth/recoveryaccount',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@resetpasswordProcess',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@resetpasswordProcess',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.resetpassword.process',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.auth.user.checkdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'auth/checkdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@checkUserData',
        'controller' => 'App\\Http\\Controllers\\Web\\Auth\\Auth_Controller@checkUserData',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'as' => 'cms.core.auth.user.checkdata',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.dashboard' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'dashboard',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@index',
        'as' => 'cms.core.dashboard',
        'namespace' => 'App\\Http\\Controllers\\Web\\Dashboard',
        'prefix' => '/dashboard',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.dashboard.menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'dashboard/menu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@menu',
        'controller' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@menu',
        'as' => 'cms.core.dashboard.menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Dashboard',
        'prefix' => '/dashboard',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.dashboard.setVerticalSidebarMenuCollapse' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'dashboard/setverticalsidebarmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@setVerticalSidebarMenuCollapse',
        'controller' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@setVerticalSidebarMenuCollapse',
        'as' => 'cms.core.dashboard.setVerticalSidebarMenuCollapse',
        'namespace' => 'App\\Http\\Controllers\\Web\\Dashboard',
        'prefix' => '/dashboard',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.dashboard.removeVerticalSidebarMenuCollapse' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'dashboard/removeverticalsidebarmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@removeVerticalSidebarMenuCollapse',
        'controller' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@removeVerticalSidebarMenuCollapse',
        'as' => 'cms.core.dashboard.removeVerticalSidebarMenuCollapse',
        'namespace' => 'App\\Http\\Controllers\\Web\\Dashboard',
        'prefix' => '/dashboard',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.dashboard.getIsVerticalSidebarMenuCollapse' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'dashboard/getisverticalsidebarmenuCollapse',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@getIsVerticalSidebarMenuCollapse',
        'controller' => 'App\\Http\\Controllers\\Web\\Dashboard\\Dashboard_Controller@getIsVerticalSidebarMenuCollapse',
        'as' => 'cms.core.dashboard.getIsVerticalSidebarMenuCollapse',
        'namespace' => 'App\\Http\\Controllers\\Web\\Dashboard',
        'prefix' => '/dashboard',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'account',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@index',
        'as' => 'cms.core.account',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'account',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@update',
        'as' => 'cms.core.account.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account.update2' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'account/update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@update',
        'as' => 'cms.core.account.update2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account.general' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'account/general',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@general',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@general',
        'as' => 'cms.core.account.general',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account.profilePicture' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'account/profilepicture',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@profilePicture',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@profilePicture',
        'as' => 'cms.core.account.profilePicture',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.account.updateProfilePicture' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'account/profilepicture',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@updateProfilePicture',
        'controller' => 'App\\Http\\Controllers\\Web\\Account\\Account_Controller@updateProfilePicture',
        'as' => 'cms.core.account.updateProfilePicture',
        'namespace' => 'App\\Http\\Controllers\\Web\\Account',
        'prefix' => '/account',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.profile' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'profile',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Profile\\Profile_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Profile\\Profile_Controller@index',
        'as' => 'cms.core.profile',
        'namespace' => 'App\\Http\\Controllers\\Web\\Profile',
        'prefix' => '/profile',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@index',
        'as' => 'cms.core.manage_article',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.templates' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/templates',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@index',
        'as' => 'cms.core.manage_article.templates',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.templates.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/templates',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@update',
        'as' => 'cms.core.manage_article.templates.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.templates.preview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/templates/preview/{surface}/{template}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@preview',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\ManageArticleTemplateController@preview',
        'as' => 'cms.core.manage_article.templates.preview',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.add' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/add',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@add',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@add',
        'as' => 'cms.core.manage_article.add',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@store',
        'as' => 'cms.core.manage_article.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.store.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/create/category',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@storeCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@storeCategory',
        'as' => 'cms.core.manage_article.store.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@edit',
        'as' => 'cms.core.manage_article.edit',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@update',
        'as' => 'cms.core.manage_article.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.update.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/update/category/submit',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@updateCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@updateCategory',
        'as' => 'cms.core.manage_article.update.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.bulk_update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/bulk_update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@bulk_update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@bulk_update',
        'as' => 'cms.core.manage_article.bulk_update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@delete',
        'as' => 'cms.core.manage_article.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.delete.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_article/delete/category/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@deleteCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@deleteCategory',
        'as' => 'cms.core.manage_article.delete.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.detaildata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailData',
        'as' => 'cms.core.manage_article.detaildata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.detaildata.category' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/detaildata/category/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailDataCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@detailDataCategory',
        'as' => 'cms.core.manage_article.detaildata.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.checkdata.category' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/checkdata/category/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@checkDataCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@checkDataCategory',
        'as' => 'cms.core.manage_article.checkdata.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listData',
        'as' => 'cms.core.manage_article.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_article.listdata.category' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_article/listdata/category',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listCategories',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Article\\Manage_Article_Controller@listCategories',
        'as' => 'cms.core.manage_article.listdata.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Article',
        'prefix' => '/manage_article',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@index',
        'as' => 'cms.core.manage_coverimage',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.add' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage/add',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@add',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@add',
        'as' => 'cms.core.manage_coverimage.add',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_coverimage/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@store',
        'as' => 'cms.core.manage_coverimage.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@edit',
        'as' => 'cms.core.manage_coverimage.edit',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_coverimage/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@update',
        'as' => 'cms.core.manage_coverimage.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_coverimage/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@delete',
        'as' => 'cms.core.manage_coverimage.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.delete.singledata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage/delete_single_data/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@deleteSingleCoverImageData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@deleteSingleCoverImageData',
        'as' => 'cms.core.manage_coverimage.delete.singledata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.detaildata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@detailData',
        'as' => 'cms.core.manage_coverimage.detaildata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_coverimage.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_coverimage/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage\\Manage_CoverImage_Controller@listData',
        'as' => 'cms.core.manage_coverimage.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_CoverImage',
        'prefix' => '/manage_coverimage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@index',
        'as' => 'cms.core.manage_event',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.add' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/add',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@add',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@add',
        'as' => 'cms.core.manage_event.add',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@store',
        'as' => 'cms.core.manage_event.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.update.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/update/category',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateCategory',
        'as' => 'cms.core.manage_event.update.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@edit',
        'as' => 'cms.core.manage_event.edit',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/update/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@update',
        'as' => 'cms.core.manage_event.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.bulk_update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/bulk_update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@bulkUpdate',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@bulkUpdate',
        'as' => 'cms.core.manage_event.bulk_update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@delete',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@delete',
        'as' => 'cms.core.manage_event.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.detaildata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@detailData',
        'as' => 'cms.core.manage_event.detaildata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listData',
        'as' => 'cms.core.manage_event.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.listdata.category' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/listdata/category',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listCategories',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listCategories',
        'as' => 'cms.core.manage_event.listdata.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.store.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/create/category',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeCategory',
        'as' => 'cms.core.manage_event.store.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.delete.category' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/delete/category/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteCategory',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteCategory',
        'as' => 'cms.core.manage_event.delete.category',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.occurrences' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/occurrences/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listOccurrences',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@listOccurrences',
        'as' => 'cms.core.manage_event.occurrences',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.occurrences.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/occurrences/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@storeOccurrence',
        'as' => 'cms.core.manage_event.occurrences.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.occurrences.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/occurrences/{idOrSlug}/{occurrenceId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@updateOccurrence',
        'as' => 'cms.core.manage_event.occurrences.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.occurrences.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/occurrences/{idOrSlug}/{occurrenceId}/cancel',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:submit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@cancelOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@cancelOccurrence',
        'as' => 'cms.core.manage_event.occurrences.cancel',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.occurrences.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/occurrences/{idOrSlug}/{occurrenceId}/delete',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteOccurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@deleteOccurrence',
        'as' => 'cms.core.manage_event.occurrences.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.registrations' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'manage_event/registrations/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@registrations',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@registrations',
        'as' => 'cms.core.manage_event.registrations',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.manage_event.registrations.attendance' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'manage_event/registrations/{registrationId}/attendance',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'permission:update data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@markAttendance',
        'controller' => 'App\\Http\\Controllers\\Web\\Manage_Event\\Manage_Event_Controller@markAttendance',
        'as' => 'cms.core.manage_event.registrations.attendance',
        'namespace' => 'App\\Http\\Controllers\\Web\\Manage_Event',
        'prefix' => '/manage_event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'event',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@index',
        'as' => 'cms.core.event',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'event/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@listData',
        'as' => 'cms.core.event.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.registrations' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'event/registrations',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@registrations',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@registrations',
        'as' => 'cms.core.event.registrations',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.occurrence' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'event/occurrence/{occurrenceId}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@occurrence',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@occurrence',
        'as' => 'cms.core.event.occurrence',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.occurrence.register' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'event/occurrence/{occurrenceId}/register',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@register',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@register',
        'as' => 'cms.core.event.occurrence.register',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.occurrence.cancel' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'event/occurrence/{occurrenceId}/cancel',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@cancel',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@cancel',
        'as' => 'cms.core.event.occurrence.cancel',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.event.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'event/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Event\\Event_Controller@detail',
        'as' => 'cms.core.event.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Event',
        'prefix' => '/event',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.notification' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'notification',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@index',
        'as' => 'cms.core.notification',
        'namespace' => 'App\\Http\\Controllers\\Web\\Notification',
        'prefix' => '/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.notification.empty' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'notification/empty',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@emptyNotification',
        'controller' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@emptyNotification',
        'as' => 'cms.core.notification.empty',
        'namespace' => 'App\\Http\\Controllers\\Web\\Notification',
        'prefix' => '/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.notification.filled' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'notification/filled',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@filledNotification',
        'controller' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@filledNotification',
        'as' => 'cms.core.notification.filled',
        'namespace' => 'App\\Http\\Controllers\\Web\\Notification',
        'prefix' => '/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.notification.testing_page' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'notification/testing',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@notificationTestingPage',
        'controller' => 'App\\Http\\Controllers\\Web\\Notification\\Notification_Controller@notificationTestingPage',
        'as' => 'cms.core.notification.testing_page',
        'namespace' => 'App\\Http\\Controllers\\Web\\Notification',
        'prefix' => '/notification',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/storage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@index',
        'as' => 'cms.admin.awesome_admin.storage',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage.create' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/storage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@save',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@save',
        'as' => 'cms.admin.awesome_admin.storage.create',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/storage/{profile}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@save',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@save',
        'as' => 'cms.admin.awesome_admin.storage.update',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage.test' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/storage/{profile}/test',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'throttle:10,1',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@test',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@test',
        'as' => 'cms.admin.awesome_admin.storage.test',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage.activate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/storage/{profile}/activate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@activate',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@activate',
        'as' => 'cms.admin.awesome_admin.storage.activate',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.storage.remove' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'awesome_admin/storage/{profile}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@remove',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\StorageSettingsController@remove',
        'as' => 'cms.admin.awesome_admin.storage.remove',
        'namespace' => NULL,
        'prefix' => '/awesome_admin/storage',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Controller@index',
        'as' => 'cms.admin.awesome_admin',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.header_navigation' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/header-navigation',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@index',
        'as' => 'cms.admin.awesome_admin.header_navigation',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.header_navigation.preview_data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/header-navigation/preview-data',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@previewData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@previewData',
        'as' => 'cms.admin.awesome_admin.header_navigation.preview_data',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.header_navigation.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/header-navigation',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Header_Navigation_Controller@update',
        'as' => 'cms.admin.awesome_admin.header_navigation.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@index',
        'as' => 'cms.admin.awesome_admin.config',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/config',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@update',
        'as' => 'cms.admin.awesome_admin.config.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.logo' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/logo/{fileName}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@siteLogo',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@siteLogo',
        'as' => 'cms.admin.awesome_admin.config.logo',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'fileName' => '[A-Za-z0-9._-]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listData',
        'as' => 'cms.admin.awesome_admin.config.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.listdata.fonts' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/listdata/fonts',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFonts',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFonts',
        'as' => 'cms.admin.awesome_admin.config.listdata.fonts',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.listdata.filefonts' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/listdata/filefonts',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFonts',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFonts',
        'as' => 'cms.admin.awesome_admin.config.listdata.filefonts',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.listdata.filefontsbyslug' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/listdata/filefonts/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFontsBySlug',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFontsBySlug',
        'as' => 'cms.admin.awesome_admin.config.listdata.filefontsbyslug',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.listdata.filefontpreview' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/listdata/filefontpreview/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFontForPreview',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@listDataFileFontForPreview',
        'as' => 'cms.admin.awesome_admin.config.listdata.filefontpreview',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.config.testurl' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/config/testurl',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@testURL',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Config_Controller@testURL',
        'as' => 'cms.admin.awesome_admin.config.testurl',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_Controller@index',
        'as' => 'cms.admin.awesome_admin.menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@index',
        'as' => 'cms.admin.awesome_admin.menu.be',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.submenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@submenu',
        'as' => 'cms.admin.awesome_admin.menu.be.submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.submenu.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/submenu/detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.be.submenu.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.category_menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.be.category_menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.parent_menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.be.parent_menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.create_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/create_submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@create_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@create_submenu',
        'as' => 'cms.admin.awesome_admin.menu.be.create_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.update_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/update_submenu/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_submenu',
        'as' => 'cms.admin.awesome_admin.menu.be.update_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.update_submenu_detail' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/update_submenu_detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.be.update_submenu_detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.delete_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/delete_submenu/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_submenu',
        'as' => 'cms.admin.awesome_admin.menu.be.delete_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.delete_submenu_detail' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/delete_submenu_detail',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.be.delete_submenu_detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.update_parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/update_parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.be.update_parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.delete_parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/delete_parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.be.delete_parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.update_categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/update_categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@update_categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.be.update_categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.delete_categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/delete_categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@delete_categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.be.delete_categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.roles' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/roles',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataRoles',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataRoles',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.roles',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataCategoryMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataCategoryMenu',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataParentMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataParentMenu',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.parentmenuforsubmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/parentmenuforsubmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataParentMenuForSubmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataParentMenuForSubmenu',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.parentmenuforsubmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.categorymenuforparentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/categorymenuforparentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataCategoryMenuForParentMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataCategoryMenuForParentMenu',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.categorymenuforparentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.submenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataSubmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataSubmenu',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.submenu.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/submenu/detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataSubmenuDetail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataSubmenuDetail',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.submenu.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.routelist' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/routes',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataRoutes',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataRoutes',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.routelist',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.listdata.permissionlist' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/listdata/permissions',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataPermissions',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@listDataPermissions',
        'as' => 'cms.admin.awesome_admin.menu.be.listdata.permissionlist',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.getVersionMenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/be/getversionmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@getVersionMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@getVersionMenu',
        'as' => 'cms.admin.awesome_admin.menu.be.getVersionMenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.checkParentMenuLink' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/checkparentmenulink',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@checkParentMenuLink',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@checkParentMenuLink',
        'as' => 'cms.admin.awesome_admin.menu.be.checkParentMenuLink',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.be.checkSubmenuLink' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/be/checksubmenulink',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@checkSubmenuLink',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_BE_Controller@checkSubmenuLink',
        'as' => 'cms.admin.awesome_admin.menu.be.checkSubmenuLink',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@index',
        'as' => 'cms.admin.awesome_admin.menu.fe',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.submenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@submenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.submenu.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/submenu/detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.fe.submenu.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.category_menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.category_menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.parent_menu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.parent_menu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.create_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/create_submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@create_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@create_submenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.create_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.update_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/update_submenu/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_submenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.update_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.update_submenu_detail' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/update_submenu_detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.fe.update_submenu_detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.delete_submenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/delete_submenu/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_submenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_submenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.delete_submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.delete_submenu_detail' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/delete_submenu_detail',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_submenu_detail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_submenu_detail',
        'as' => 'cms.admin.awesome_admin.menu.fe.delete_submenu_detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.update_parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/update_parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.update_parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.update_parentmenu.dropdown' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/update_parentmenu/dropdown',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_parentmenu_dropdown',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_parentmenu_dropdown',
        'as' => 'cms.admin.awesome_admin.menu.fe.update_parentmenu.dropdown',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.delete_parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/delete_parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_parentmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_parentmenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.delete_parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.update_categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/update_categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@update_categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.update_categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.delete_categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/delete_categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_categorymenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@delete_categorymenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.delete_categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.roles' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/roles',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataRoles',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataRoles',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.roles',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.categorymenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/categorymenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataCategoryMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataCategoryMenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.categorymenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.parentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/parentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.parentmenu.dropdown' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/parentmenu/dropdown/{parentCode}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenuDropdown',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenuDropdown',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenu.dropdown',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.parentmenuforsubmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/parentmenuforsubmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenuForSubmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataParentMenuForSubmenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.parentmenuforsubmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.categorymenuforparentmenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/categorymenuforparentmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataCategoryMenuForParentMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataCategoryMenuForParentMenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.categorymenuforparentmenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.submenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/submenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataSubmenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataSubmenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.submenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.submenu.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/submenu/detail/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataSubmenuDetail',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataSubmenuDetail',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.submenu.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.routelist' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/routes',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataRoutes',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataRoutes',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.routelist',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.listdata.permissionlist' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/listdata/permissions',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataPermissions',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@listDataPermissions',
        'as' => 'cms.admin.awesome_admin.menu.fe.listdata.permissionlist',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.getVersionMenu' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/menu/fe/getversionmenu',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@getVersionMenu',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@getVersionMenu',
        'as' => 'cms.admin.awesome_admin.menu.fe.getVersionMenu',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.checkParentMenuLink' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/checkparentmenulink',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@checkParentMenuLink',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@checkParentMenuLink',
        'as' => 'cms.admin.awesome_admin.menu.fe.checkParentMenuLink',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.menu.fe.checkSubmenuLink' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/menu/fe/checksubmenulink',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@checkSubmenuLink',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Menu_FE_Controller@checkSubmenuLink',
        'as' => 'cms.admin.awesome_admin.menu.fe.checkSubmenuLink',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@index',
        'as' => 'cms.admin.awesome_admin.role',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.createV2' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/create/v2',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@createV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@createV2',
        'as' => 'cms.admin.awesome_admin.role.createV2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.editV2' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/edit/v2/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@editV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@editV2',
        'as' => 'cms.admin.awesome_admin.role.editV2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/role',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@store',
        'as' => 'cms.admin.awesome_admin.role.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.storeV2' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/roleV2',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@storeV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@storeV2',
        'as' => 'cms.admin.awesome_admin.role.storeV2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/role/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@update',
        'as' => 'cms.admin.awesome_admin.role.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.updateV2' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/role/editV2/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@updateV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@updateV2',
        'as' => 'cms.admin.awesome_admin.role.updateV2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/role/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@destroy',
        'as' => 'cms.admin.awesome_admin.role.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.deleteV2' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/role/delete/v2/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@destroyV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@destroyV2',
        'as' => 'cms.admin.awesome_admin.role.deleteV2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.list' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listData',
        'as' => 'cms.admin.awesome_admin.role.list',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.listpermission' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/listdatapermission',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listDataPermission',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listDataPermission',
        'as' => 'cms.admin.awesome_admin.role.listpermission',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.listpermissionv2' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/listdatapermissionv2',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listDataPermissionV2',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@listDataPermissionV2',
        'as' => 'cms.admin.awesome_admin.role.listpermissionv2',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@detailData',
        'as' => 'cms.admin.awesome_admin.role.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.role.test' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/role/test',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@test',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Role_Controller@test',
        'as' => 'cms.admin.awesome_admin.role.test',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/permission',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@index',
        'as' => 'cms.admin.awesome_admin.permission',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/permission',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@store',
        'as' => 'cms.admin.awesome_admin.permission.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/permission/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@update',
        'as' => 'cms.admin.awesome_admin.permission.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/permission/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@destroy',
        'as' => 'cms.admin.awesome_admin.permission.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission.list' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/permission/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@listData',
        'as' => 'cms.admin.awesome_admin.permission.list',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.permission.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/permission/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Permission_Controller@detailData',
        'as' => 'cms.admin.awesome_admin.permission.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@index',
        'as' => 'cms.admin.awesome_admin.user',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/user',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@store',
        'as' => 'cms.admin.awesome_admin.user.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.bulk_update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/user/bulk_update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@bulk_update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@bulk_update',
        'as' => 'cms.admin.awesome_admin.user.bulk_update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@edit',
        'as' => 'cms.admin.awesome_admin.user.edit',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/user/update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@update',
        'as' => 'cms.admin.awesome_admin.user.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/user/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@destroy',
        'as' => 'cms.admin.awesome_admin.user.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.list' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@listData',
        'as' => 'cms.admin.awesome_admin.user.list',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.detail' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@detailData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@detailData',
        'as' => 'cms.admin.awesome_admin.user.detail',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.getdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/getdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@getUserData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@getUserData',
        'as' => 'cms.admin.awesome_admin.user.getdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.checkdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/checkdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@checkUserData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@checkUserData',
        'as' => 'cms.admin.awesome_admin.user.checkdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.user.checkdataforupdate' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/user/checkdataforupdate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@checkUserDataForUpdate',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_User_Controller@checkUserDataForUpdate',
        'as' => 'cms.admin.awesome_admin.user.checkdataforupdate',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@index',
        'as' => 'cms.admin.awesome_admin.smtp',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/smtp',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@store',
        'as' => 'cms.admin.awesome_admin.smtp.store',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp/edit/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@edit',
        'as' => 'cms.admin.awesome_admin.smtp.edit',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/smtp/update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@update',
        'as' => 'cms.admin.awesome_admin.smtp.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.update.service' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/smtp/update/service',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@update_service',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@update_service',
        'as' => 'cms.admin.awesome_admin.smtp.update.service',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.delete' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/smtp/delete/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@destroy',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@destroy',
        'as' => 'cms.admin.awesome_admin.smtp.delete',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@listData',
        'as' => 'cms.admin.awesome_admin.smtp.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.detaildata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp/detaildata/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@detaildata',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@detaildata',
        'as' => 'cms.admin.awesome_admin.smtp.detaildata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.detaildata.setservice' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp/detailsetdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@detailDataSetService',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@detailDataSetService',
        'as' => 'cms.admin.awesome_admin.smtp.detaildata.setservice',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.smtp.testing' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/smtp/testing',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@testing',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_SMTP_Controller@testing',
        'as' => 'cms.admin.awesome_admin.smtp.testing',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@index',
        'as' => 'cms.admin.awesome_admin.language',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.untranslated' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/untranslated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@untranslated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@untranslated',
        'as' => 'cms.admin.awesome_admin.language.untranslated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.translated' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/translated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@translated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@translated',
        'as' => 'cms.admin.awesome_admin.language.translated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.update.untranslated' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/language/update/untranslated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@update_untranslated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@update_untranslated',
        'as' => 'cms.admin.awesome_admin.language.update.untranslated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.update.translated' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/language/update/translated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@update_translated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@update_translated',
        'as' => 'cms.admin.awesome_admin.language.update.translated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.listdata' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/listdata',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listData',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listData',
        'as' => 'cms.admin.awesome_admin.language.listdata',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.listdata.untranslated' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/listdata/untranslated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listDataUntranslated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listDataUntranslated',
        'as' => 'cms.admin.awesome_admin.language.listdata.untranslated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.listdata.translated' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/listdata/translated',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listDataTranslated',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@listDataTranslated',
        'as' => 'cms.admin.awesome_admin.language.listdata.translated',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.setlanguage' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/setlanguage/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@setLanguage',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@setLanguage',
        'as' => 'cms.admin.awesome_admin.language.setlanguage',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.language.getlanguage' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/language/getlanguage',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@getLanguage',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Language_Controller@getLanguage',
        'as' => 'cms.admin.awesome_admin.language.getlanguage',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/appearance',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@index',
        'as' => 'cms.admin.awesome_admin.appearance',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/appearance/update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@update',
        'as' => 'cms.admin.awesome_admin.appearance.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance.image.upload' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/appearance/image',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@uploadImage',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@uploadImage',
        'as' => 'cms.admin.awesome_admin.appearance.image.upload',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance.image.remove' => 
    array (
      'methods' => 
      array (
        0 => 'DELETE',
      ),
      'uri' => 'awesome_admin/appearance/image',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@removeImage',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@removeImage',
        'as' => 'cms.admin.awesome_admin.appearance.image.remove',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance.listdata.pagethemesetting' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/appearance/pagethemesetting/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@getPageThemeSettingJson',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@getPageThemeSettingJson',
        'as' => 'cms.admin.awesome_admin.appearance.listdata.pagethemesetting',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.appearance.listdata.pagetheme' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/appearance/listdata/pagetheme/{idOrSlug}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@listDataPageTheme',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Appearance_Controller@listDataPageTheme',
        'as' => 'cms.admin.awesome_admin.appearance.listdata.pagetheme',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.themes' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'awesome_admin/themes',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Themes_Controller@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Themes_Controller@index',
        'as' => 'cms.admin.awesome_admin.themes',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.admin.awesome_admin.themes.update' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'awesome_admin/themes/update',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Themes_Controller@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Awesome_Admin\\Awesome_Admin_Themes_Controller@update',
        'as' => 'cms.admin.awesome_admin.themes.update',
        'namespace' => 'App\\Http\\Controllers\\Web\\Awesome_Admin',
        'prefix' => '/awesome_admin',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.index' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'workflow',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@index',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@index',
        'as' => 'cms.core.workflow.index',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.data' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'workflow/data',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@data',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@data',
        'as' => 'cms.core.workflow.data',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.create' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'workflow/create',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@create',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@create',
        'as' => 'cms.core.workflow.create',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.store' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'workflow',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@store',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@store',
        'as' => 'cms.core.workflow.store',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.edit' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'workflow/{workflow}/edit',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@edit',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@edit',
        'as' => 'cms.core.workflow.edit',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.update' => 
    array (
      'methods' => 
      array (
        0 => 'PUT',
      ),
      'uri' => 'workflow/{workflow}',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@update',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@update',
        'as' => 'cms.core.workflow.update',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.publish' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'workflow/{workflow}/publish',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@publish',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@publish',
        'as' => 'cms.core.workflow.publish',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.duplicate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'workflow/{workflow}/duplicate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:add data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@duplicate',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@duplicate',
        'as' => 'cms.core.workflow.duplicate',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.archive' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'workflow/{workflow}/archive',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:delete data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@archive',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@archive',
        'as' => 'cms.core.workflow.archive',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.simulate' => 
    array (
      'methods' => 
      array (
        0 => 'POST',
      ),
      'uri' => 'workflow/{workflow}/simulate',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:edit data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@simulate',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@simulate',
        'as' => 'cms.core.workflow.simulate',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'cms.core.workflow.runs' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'workflow/{workflow}/runs',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
          1 => 'auth',
          2 => 'checkSuspended',
          3 => 'App\\Http\\Middleware\\WorkflowAccess:read data',
        ),
        'uses' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@runs',
        'controller' => 'App\\Http\\Controllers\\Web\\Workflow\\WorkflowController@runs',
        'as' => 'cms.core.workflow.runs',
        'namespace' => NULL,
        'prefix' => '/workflow',
        'where' => 
        array (
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
        'workflow' => '[0-9]+',
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'generated::2yDEKaRpq3NAX2Q8' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'POST',
        2 => 'HEAD',
      ),
      'uri' => 'broadcasting/auth',
      'action' => 
      array (
        'middleware' => 
        array (
          0 => 'web',
        ),
        'uses' => '\\Illuminate\\Broadcasting\\BroadcastController@authenticate',
        'controller' => '\\Illuminate\\Broadcasting\\BroadcastController@authenticate',
        'namespace' => NULL,
        'prefix' => '',
        'where' => 
        array (
        ),
        'excluded_middleware' => 
        array (
          0 => 'Illuminate\\Foundation\\Http\\Middleware\\PreventRequestForgery',
        ),
        'as' => 'generated::2yDEKaRpq3NAX2Q8',
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'scramble.dev-tools.asset' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => '_scramble/dev-tools/devtools.js',
      'action' => 
      array (
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:0:{}s:8:"function";s:315:"function () {
            $path = \\Dedoc\\Scramble\\Support\\DevTools::assetPath();

            abort_unless(is_file($path), 404);

            return response()->file($path, [
                \'Cache-Control\' => \'no-store\',
                \'Content-Type\' => \'text/javascript; charset=UTF-8\',
            ]);
        }";s:5:"scope";s:38:"Dedoc\\Scramble\\ScrambleServiceProvider";s:4:"this";N;s:4:"self";s:32:"0000000000000ad70000000000000000";}}',
        'as' => 'scramble.dev-tools.asset',
        'middleware' => 
        array (
          0 => 'web',
          1 => 'Dedoc\\Scramble\\Http\\Middleware\\RestrictedDocsAccess',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'scramble.docs.ui' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'docs/api',
      'action' => 
      array (
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:1:{s:3:"api";s:7:"default";}s:8:"function";s:697:"function (\\Dedoc\\Scramble\\CacheableGenerator $generator) use ($api) {
                    $config = \\Dedoc\\Scramble\\Scramble::getGeneratorConfig($api);
                    $result = $generator->generate($config);

                    return view($config->renderer()->view, [
                        /*
                         * `spec` here is for backward compatibility in case there is a
                         * stale published view that expects it to exist, will be removed in 1.0
                         */
                        \'spec\' => $result->spec(),
                        \'config\' => $config,
                        \'result\' => $result,
                    ]);
                }";s:5:"scope";s:38:"Dedoc\\Scramble\\ScrambleServiceProvider";s:4:"this";N;s:4:"self";s:32:"0000000000000ad90000000000000000";}}',
        'as' => 'scramble.docs.ui',
        'middleware' => 
        array (
          0 => 'web',
          1 => 'Dedoc\\Scramble\\Http\\Middleware\\RestrictedDocsAccess',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
    'scramble.docs.document' => 
    array (
      'methods' => 
      array (
        0 => 'GET',
        1 => 'HEAD',
      ),
      'uri' => 'docs/api.json',
      'action' => 
      array (
        'uses' => 'O:55:"Laravel\\SerializableClosure\\UnsignedSerializableClosure":1:{s:12:"serializable";O:46:"Laravel\\SerializableClosure\\Serializers\\Native":5:{s:3:"use";a:1:{s:3:"api";s:7:"default";}s:8:"function";s:264:"function (\\Dedoc\\Scramble\\CacheableGenerator $generator) use ($api) {
                    $config = \\Dedoc\\Scramble\\Scramble::getGeneratorConfig($api);

                    return response()->json($generator($config), options: JSON_PRETTY_PRINT);
                }";s:5:"scope";s:38:"Dedoc\\Scramble\\ScrambleServiceProvider";s:4:"this";N;s:4:"self";s:32:"0000000000000adb0000000000000000";}}',
        'as' => 'scramble.docs.document',
        'middleware' => 
        array (
          0 => 'web',
          1 => 'Dedoc\\Scramble\\Http\\Middleware\\RestrictedDocsAccess',
        ),
      ),
      'fallback' => false,
      'defaults' => 
      array (
      ),
      'wheres' => 
      array (
      ),
      'bindingFields' => 
      array (
      ),
      'lockSeconds' => NULL,
      'waitSeconds' => NULL,
      'withTrashed' => false,
    ),
  ),
)
);
