import 'lite-youtube-embed';
import BasePage from './base-page';
import Lightbox from 'fslightbox';
import './partials/spa-navigation';

window.fslightbox = Lightbox;

class Home extends BasePage {
  onReady() {
    this.initFeaturedTabs();
    this.initHeroShopNowAnimation();
  }

  /**
   * used in views/components/home/featured-products-style*.twig
   */
  initFeaturedTabs() {
    app.all('.tab-trigger', (el) => {
      el.addEventListener('click', ({ currentTarget: btn }) => {
        let id = btn.dataset.componentId;
        // btn.setAttribute('fill', 'solid');
        app
          .toggleClassIf(
            `#${id} .tabs-wrapper>div`,
            'is-active opacity-0 translate-y-3',
            'inactive',
            (tab) => tab.id == btn.dataset.target,
          )
          .toggleClassIf(
            `#${id} .tab-trigger`,
            'is-active',
            'inactive',
            (tabBtn) => tabBtn == btn,
          );

        // fadeIn active tabe
        setTimeout(
          () =>
            app.toggleClassIf(
              `#${id} .tabs-wrapper>div`,
              'opacity-100 translate-y-0',
              'opacity-0 translate-y-3',
              (tab) => tab.id == btn.dataset.target,
            ),
          100,
        );
      });
    });
    document
      .querySelectorAll('.s-block-tabs')
      .forEach((block) => block.classList.add('tabs-initialized'));
  }

  /**
   * Spreading white overlay animation for hero shop now button
   */
  initHeroShopNowAnimation() {
    const shopNowBtn = document.querySelector('.hero-shop-now-btn');
    if (!shopNowBtn) return;

    shopNowBtn.addEventListener('click', (e) => {
      const url = shopNowBtn.dataset.url;
      if (!url) return;

      // Get button position
      const rect = shopNowBtn.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      // Create overlay element
      const overlay = document.createElement('div');
      overlay.className = 'hero-shop-overlay';
      overlay.style.left = `${centerX}px`;
      overlay.style.top = `${centerY}px`;
      document.body.appendChild(overlay);

      // Trigger animation
      requestAnimationFrame(() => {
        overlay.classList.add('active');
      });

      // Redirect after animation
      setTimeout(() => {
        window.location.href = url;
      }, 800);
    });
  }
}

Home.initiateWhenReady(['index']);
