<nav class="article-reading-navigation" aria-label="<?php echo e(t('Article navigation')); ?>">
    <p class="article-reading-navigation__heading"><?php echo e(t('Continue reading')); ?></p>
    <div class="article-reading-navigation__grid">
        <?php $__currentLoopData = ['previous' => $previousArticle ?? null, 'next' => $nextArticle ?? null]; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $direction => $neighbor): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <?php if($neighbor): ?>
                <?php
                    $thumbnail = $neighbor->thumb_s && Storage::disk('public')->exists($neighbor->thumb_s) ? Storage::url($neighbor->thumb_s) : asset('assets/images/article/article-image-placeholder.svg');
                    $category = $neighbor->category?->name;
                    $minutes = max(1, (int) ceil(str_word_count(strip_tags((string) $neighbor->content)) / 220));
                ?>
                <a class="article-reading-navigation__card article-reading-navigation__card--<?php echo e($direction); ?>" href="<?php echo e(route('cms.core.article.detail', $neighbor->uri)); ?>">
                    <span class="article-reading-navigation__direction">
                        <?php if($direction === 'previous'): ?><span class="article-reading-navigation__arrow"><i class="fas fa-arrow-left" aria-hidden="true"></i></span><?php endif; ?>
                        <span><?php echo e($direction === 'previous' ? t('Previous article') : t('Next article')); ?></span>
                        <?php if($direction === 'next'): ?><span class="article-reading-navigation__arrow"><i class="fas fa-arrow-right" aria-hidden="true"></i></span><?php endif; ?>
                    </span>
                    <span class="article-reading-navigation__body">
                        <img src="<?php echo e($thumbnail); ?>" alt="" width="76" height="72" loading="lazy">
                        <span class="article-reading-navigation__copy">
                            <small><?php if($category): ?><?php echo e($category); ?> · <?php endif; ?><?php echo e($minutes); ?> <?php echo e(t('min read')); ?></small>
                            <strong><?php echo e($neighbor->title); ?></strong>
                        </span>
                    </span>
                </a>
            <?php endif; ?>
        <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
    </div>
</nav>
<?php /**PATH D:\Laragon\www\laravel-13-phoenix\resources\views/article/templates/partials/detail-reading-cards.blade.php ENDPATH**/ ?>