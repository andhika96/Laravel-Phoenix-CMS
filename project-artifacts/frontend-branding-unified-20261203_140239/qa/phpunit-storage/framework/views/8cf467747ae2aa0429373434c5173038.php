<?php $__env->startSection('title', 'Header Navigation Preview'); ?>

<?php $__env->startPush('css'); ?>
	<link rel="stylesheet" href="<?php echo e(asset('assets/css/header-navigation/awesome-admin-header-navigation-preview.css?v=').time()); ?>">
<?php $__env->stopPush(); ?>

<?php $__env->startSection('content'); ?>
	<main>
		<section class="header-preview-hero" data-frontend-header-first-section>
			<h1>Room for bigger ideas.</h1>
			<p>Clear navigation helps visitors find what they need. Preview your header changes on this sample page.</p>
		</section>

		<section class="header-preview-journal-section" data-frontend-header-first-section aria-labelledby="previewJournalHeading">
			<div class="header-preview-journal">
				<div class="header-preview-journal-intro">
					<span class="header-preview-kicker">The journal</span>
					<h2 id="previewJournalHeading">A little space for inspiration.</h2>
					<p>Thoughtful ideas, fresh perspectives, and small details that make a difference.</p>
				</div>

				<article class="header-preview-feature">
					<div>
						<span class="header-preview-kicker">Featured story · 5 min read</span>
						<h3>Good ideas need room to grow.</h3>
						<p>A quieter pace can bring a clearer perspective. Sometimes the best place to begin is with a little less noise and a little more curiosity.</p>
						<p>Take a moment to notice what matters. Leave space for the next possibility.</p>
					</div>
					<img src="<?php echo e(asset('assets/images/trees-on-forest-at-daytime-1083515.jpg')); ?>" alt="Sunlight filtering through a quiet green forest" width="560" height="240" loading="lazy">
				</article>

				<section class="header-preview-notes" aria-labelledby="previewNotesHeading">
					<h3 id="previewNotesHeading">Latest notes</h3>
					<article class="header-preview-note">
						<span class="header-preview-note-number" aria-hidden="true">01</span>
						<div>
							<h4>The beauty of keeping things simple</h4>
							<p>Find clarity by giving the essentials a little more room.</p>
						</div>
						<span class="header-preview-note-meta">Design · 3 min read</span>
					</article>
					<article class="header-preview-note">
						<span class="header-preview-note-number" aria-hidden="true">02</span>
						<div>
							<h4>Small details, lasting impressions</h4>
							<p>A considered detail can make an everyday experience feel special.</p>
						</div>
						<span class="header-preview-note-meta">Perspective · 4 min read</span>
					</article>
					<article class="header-preview-note">
						<span class="header-preview-note-number" aria-hidden="true">03</span>
						<div>
							<h4>A fresh perspective starts here</h4>
							<p>Stay curious about familiar places and the possibilities ahead.</p>
						</div>
						<span class="header-preview-note-meta">Inspiration · 3 min read</span>
					</article>
				</section>

				<footer class="header-preview-journal-footer">
					<strong>Phoenix CMS</strong>
					<span>Made for ideas worth sharing.</span>
					<small>Sample preview content</small>
				</footer>
			</div>
		</section>
	</main>
<?php $__env->stopSection(); ?>

<?php echo $__env->make('themes.'.custom_theme('frontend'), array_diff_key(get_defined_vars(), ['__data' => 1, '__path' => 1]))->render(); ?><?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/awesome_admin/header_navigation/header_navigation_preview.blade.php ENDPATH**/ ?>