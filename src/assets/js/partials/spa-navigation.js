/**
 * SPA Navigation Handler
 * Handles category navigation within the home page without full page reloads
 */
class SPANavigation {
  constructor() {
    this.homeContent = null;
    this.categoryContent = null;
    this.currentCategoryId = null;
    this.isAnimating = false;
    this.originalHomeHTML = null;
    this.categoryDescriptions = this.getCategoryDescriptions();

    this.init();
  }

  /**
   * Category descriptions mapping
   */
  getCategoryDescriptions() {
    const isArabic = document.documentElement.lang === 'ar';
    return {
      candle: {
        ar: 'شموع شابي لو غير معطرة. جميع التصاميم منفّذة يدوياً على الشموع. تتوفر الشموع خلال(20 أيام) عند نفاذ الكمية.',
        en: 'Shabby Lou candles are unscented. All designs are applied manually on the candles. Candles will be available within 20 days after stock runs out.',
      },
      'candle cups': {
        ar: 'جميع التصاميم تُطبَّق يدويًا على حوامل شموع شابي لو. تتوفر حوامل الشموع خلال(20 أيام) عند نفاذ الكمية.',
        en: 'Shabby lou candle cups are handmade, all designs are applied manually. Candle cups will be available within 20 days after stock runs out.',
      },
      cavases: {
        ar: 'جميع التصاميم تُطبَّق يدويًا على لوحات شابي لو. تتوفر اللوحات خلال(20 أيام) عند نفاذ الكمية.',
        en: 'Shabby lou canvases are handmade, all designs are applied manually. Our Canvases will be available within 20 days after stock runs out.',
      },
      'artistic stationery': {
        ar: 'القرطاسية الفنية من شابي لو مصنوعة يدويًا ومُنجزة بعناية، حيث يُطبَّق كل تصميم يدويًا بالكامل. تتوفر خلال(20 أيام) عند نفاذ الكمية.',
        en: 'Shabby lou stationery pieces are handmade and individually crafted, with every design applied manually by hand. Restocks are ready within 20 days.',
      },
      'mixed media art framed': {
        ar: 'مجموعة الوسائط المتعددة مع برواز خشبي من شابي لو مصنوعة يدويًا ومُنجزة بشكل فردي، وجميع التصاميم تُطبَّق يدويًا. تتوفر خلال(20 أيام) عند نفاذ الكمية.',
        en: 'Shabby lou mixed media art framed pieces are handmade and individually crafted, with every design applied manually by hand. Restocks are ready within 20 days.',
      },
      'bunch of joy': {
        ar: 'تلتقي القطع المعتقة من بانش أوف جوي مع أعمال شابي لو اليدوية لتمنح الدفء، والسحر، وهدايا مليئة بالمشاعر. تتوفر خلال(20 أيام) عند نفاذ الكمية.',
        en: "Bunch of joy's vintage items meet Shabby Lou's handmade pieces to bring warmth, charm, and thoughtful gifts. Restocks are ready within 20 days.",
      },
      'concept box': {
        ar: 'ثيم بوكس من شابي لو هو ابتكار مستوحى من الطابع المعتق، مصنوع يدويًا بعناية، ومغلّف بشكل جميل، ومصمَّم ليمنح الدفء والراحة، إضافةً إلى متعة حسّية وبصرية. يتوفر خلال(20 أيام) عند نفاذ الكمية.',
        en: 'The concept box from Shabby Lou is a vintage-inspired creation, thoughtfully handmade, beautifully wrapped, and designed to bring warmth, and coziness, in addition to a sensory and visual delight. Restocks are ready within 20 days.',
      },
      'dar zahr soaps': {
        ar: 'دار زهر، علامة تُعنى بالصابون المصنع بعناية وحب، محضّر يدويًا من مكوّنات طبيعية خام، خالية من المواد الكيميائية القاسية، وغنية بما ينفع البشرة ويغذّيها.',
        en: '"Dar Zahr" (House of Flower / Home of Bloom). A collection dedicated to share soaps that are lovingly handcrafted using raw, natural ingredients, free from harsh chemicals and full of skin-loving benefits.',
      },
    };
  }

  /**
   * Initialize the SPA navigation system
   */
  init() {
    // Wire logo/home-btn on every page immediately — no page-guard needed
    const wireLogoNow = () => this.wireLogoAndHomeBtn();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', wireLogoNow);
    } else {
      wireLogoNow();
    }

    // Full SPA setup only on home page
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () =>
        this.waitForSallaAndSetup(),
      );
    } else {
      this.waitForSallaAndSetup();
    }
  }

  /**
   * Wire logo + home-btn to navigate home (or scroll-to-top) on ALL pages.
   * On non-home pages they just do a normal navigation to store root.
   */
  wireLogoAndHomeBtn() {
    document
      .querySelectorAll('.spa-header-back-btn, .navbar-brand')
      .forEach((el) => {
        el.addEventListener(
          'click',
          (e) => {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();

            if (
              this.categoryContent &&
              !this.categoryContent.classList.contains('hidden')
            ) {
              // Inside a SPA category view → animate back to home
              this.navigateToHome();
            } else if (this.isHomePage()) {
              // Already on home normal view → scroll to top
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              // Any other page → hard navigate to store root
              window.location.href = '/';
            }
          },
          true, // capture phase beats menu component listeners
        );
      });
  }

  /**
   * Wait for Salla to be ready then setup
   */
  waitForSallaAndSetup() {
    // Check if salla global is available
    if (typeof salla !== 'undefined' && salla.onReady) {
      salla.onReady().then(() => {
        this.setup();
      });
    } else {
      setTimeout(() => this.setup(), 500);
    }
  }

  /**
   * Setup event listeners and initial state
   */
  setup() {
    if (!this.isHomePage()) {
      console.log('[SPA] Not on home page, skipping SPA setup');
      return;
    }

    // Save reference to home content
    this.homeContent = document.querySelector('#main-content');

    // Store original home HTML for restoration
    this.originalHomeHTML = this.homeContent?.innerHTML;

    // Create category container (hidden initially)
    this.createCategoryContainer();

    // Listen for popstate (browser back/forward)
    window.addEventListener('popstate', (e) => this.handlePopState(e));

    // Setup menu click interceptors after menu loads
    this.waitForMenu().then(() => {
      this.interceptMenuClicks();
    });

    // Check URL on initial load for category state
    this.checkInitialState();
  }

  /**
   * Check if we're on the home page
   */
  isHomePage() {
    return salla.config.properties_.page.slug === 'index';
    // return false;
  }

  /**
   * Wait for the custom main menu to be rendered
   */
  waitForMenu() {
    return new Promise((resolve) => {
      let attempts = 0;
      const maxAttempts = 50; // 5 seconds max wait

      const checkMenu = () => {
        attempts++;
        const menu = document.querySelector('custom-main-menu .main-menu');
        const menuItems = menu ? menu.querySelectorAll('li') : [];

        if (menu && menuItems.length > 0) {
          resolve();
        } else if (attempts >= maxAttempts) {
          resolve(); // Resolve anyway to prevent hanging
        } else {
          setTimeout(checkMenu, 100);
        }
      };
      checkMenu();
    });
  }

  /**
   * Create the category content container
   */
  createCategoryContainer() {
    // Create container for category products
    this.categoryContent = document.createElement('div');
    this.categoryContent.id = 'spa-category-content';
    this.categoryContent.className = 'spa-category-container hidden';
    this.categoryContent.innerHTML = `
      <div class="spa-category-header py-2 bg-[#e8dbd3]">
        <div class="flex items-center justify-center gap-3 md:gap-5 container">
          <img src="" alt="" class="spa-rose-up h-12 object-contain">
          <p class="spa-category-title font-pretty-shine text-2xl text-center font-normal"></p>
          <img src="" alt="" class="spa-rose-down h-12 object-contain">
        </div>
      </div>
      <div class="spa-category-description container mx-auto px-2.5 md:px-5 mt-6 hidden">
        <div class="max-w-3xl mx-auto text-center">
          <p class="text-gray-600 text-sm md:text-base leading-relaxed"></p>
        </div>
      </div>
      <div class="spa-products-wrapper container px-2.5 md:px-5 mb-10 mt-6 pt-2">
        <div class="flex min-h-screen">
          <div class="spa-products-container flex-1 min-w-0 overflow-auto"></div>
        </div>
      </div>
    `;

    // Insert after main content (for proper transitions)
    this.homeContent?.after(this.categoryContent);
  }

  /**
   * Wire header back-to-home buttons and logo to same SPA behavior
   */
  setupHeaderBackButton() {
    const handleHomeClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (!this.categoryContent.classList.contains('hidden')) {
        // In category view → animate back to home
        this.navigateToHome();
      } else {
        // Already on home view → scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    document
      .querySelectorAll('.spa-header-back-btn, .navbar-brand')
      .forEach((el) => {
        el.addEventListener('click', handleHomeClick, true); // capture phase
      });
  }

  /**
   * Intercept menu link clicks
   */
  interceptMenuClicks() {
    // Use event delegation on the document level with capture phase
    // This ensures we catch clicks before they navigate
    document.addEventListener(
      'click',
      (e) => {
        // Ignore clicks on the logo/brand or SPA home button
        if (e.target.closest('.navbar-brand, .spa-header-back-btn')) return;

        // Check if click is on a menu link
        const link = e.target.closest(
          'custom-main-menu a, .main-menu a, .mobile-menu a, .mm-spn a',
        );
        if (!link) return;

        const href = link.getAttribute('href');

        // Check if it's a category link
        if (this.isCategoryLink(href, link)) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();

          // Close mobile menu if open
          const closeBtn = document.querySelector('.close-mobile-menu');
          const mobileMenuOpen =
            document.body.classList.contains('mm-ocd-opened');
          if (mobileMenuOpen && closeBtn) {
            closeBtn.click();
            // Delay navigation for mobile menu close animation
            setTimeout(() => {
              const categoryData = this.extractCategoryData(href, link);
              if (categoryData) {
                this.navigateToCategory(categoryData);
              }
            }, 300);
          } else {
            const categoryData = this.extractCategoryData(href, link);
            if (categoryData) {
              this.navigateToCategory(categoryData);
            }
          }
        }
      },
      true,
    ); // Use capture phase!

    // Mark existing menu items as SPA-enabled
    const menuItems = document.querySelectorAll(
      'custom-main-menu .main-menu a',
    );

    menuItems.forEach((link) => {
      const href = link.getAttribute('href');
      if (this.isCategoryLink(href, link)) {
        link.setAttribute('data-spa-enabled', 'true');
      }
    });
  }

  /**
   * Check if URL is a category link
   */
  isCategoryLink(href, linkElement = null) {
    // If the link has data-spa-category or data-spa-enabled attribute, it's a category
    if (
      linkElement &&
      (linkElement.hasAttribute('data-spa-category') ||
        linkElement.hasAttribute('data-spa-enabled') ||
        linkElement.hasAttribute('data-category-id'))
    ) {
      return true;
    }

    if (!href) return false;

    // Excluded paths that are NOT categories
    const excludedPaths = [
      'cart',
      'login',
      'profile',
      'wishlist',
      'checkout',
      'register',
      'account',
      'search',
      'page',
      'blog',
      'thank-you',
      'order',
      'brands',
      'offers',
      '#',
    ];

    const hrefLower = href.toLowerCase();

    // Check if any excluded path is in the href
    if (excludedPaths.some((path) => hrefLower.includes(path))) {
      return false;
    }

    // Skip home links
    if (
      href === '/' ||
      href === window.location.origin ||
      href === window.location.origin + '/'
    ) {
      return false;
    }

    // Match category URLs - very common patterns
    if (href.match(/\/c\/|\/category\/|\/categories\//i)) {
      return true;
    }

    // If href has a path segment (not home), assume it's likely a category
    // This is broad but necessary for Salla's dynamic menus
    try {
      const url = new URL(href, window.location.origin);
      const pathParts = url.pathname.split('/').filter(Boolean);
      // If there's at least one path segment and it's not in excluded list
      if (pathParts.length >= 1) {
        return true;
      }
    } catch (e) {
      // Invalid URL, skip
    }

    return false;
  }

  /**
   * Extract category data from link
   */
  extractCategoryData(href, linkElement) {
    const categoryId = linkElement.dataset.categoryId;
    const categoryTitle = linkElement.dataset.categoryTitle;
    const categorySource = 'product.index';

    // Get the title from the link element
    const titleElement = linkElement.querySelector('span') || linkElement;
    const title = categoryTitle || titleElement.textContent.trim();

    return {
      href: href,
      title: title,
      source: categorySource,
      sourceValue: categoryId,
    };
  }

  /**
   * Navigate to a category (SPA style)
   */
  async navigateToCategory(categoryData) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const { href, title, source, sourceValue } = categoryData;

    // Update URL without reload
    window.history.pushState(
      { type: 'category', data: categoryData },
      title,
      href,
    );

    // Store current category
    this.currentCategoryId = sourceValue;

    // Animate transition
    await this.animateTransition('category', categoryData);

    this.isAnimating = false;
  }

  /**
   * Navigate back to home
   */
  async navigateToHome() {
    if (this.isAnimating) return;
    this.isAnimating = true;

    // Update URL
    window.history.pushState({ type: 'home' }, '', '/');

    // Clear current category
    this.currentCategoryId = null;

    // Animate transition
    await this.animateTransition('home');

    this.isAnimating = false;
  }

  /**
   * Handle browser back/forward navigation
   */
  async handlePopState(event) {
    if (this.isAnimating) return;
    this.isAnimating = true;

    const state = event.state;

    if (state?.type === 'category') {
      this.currentCategoryId = state.data.sourceValue;
      await this.animateTransition('category', state.data);
    } else {
      this.currentCategoryId = null;
      await this.animateTransition('home');
    }

    this.isAnimating = false;
  }

  /**
   * Animate content transition
   */
  async animateTransition(targetType, categoryData = null) {
    const homeWrapper = this.homeContent;
    const categoryWrapper = this.categoryContent;

    // Determine if we're switching between categories (category already visible)
    const isCategorySwap =
      targetType === 'category' &&
      !categoryWrapper.classList.contains('hidden');

    if (isCategorySwap) {
      // --- CATEGORY → CATEGORY swap ---
      categoryWrapper.classList.add('spa-swap-out');

      await this.delay(300);

      this.updateCategoryContent(categoryData);

      categoryWrapper.classList.remove('spa-swap-out');
      categoryWrapper.classList.add('spa-swap-in');

      await this.delay(400);
      categoryWrapper.classList.remove('spa-swap-in');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (targetType === 'category') {
      // --- HOME → CATEGORY ---
      this.updateCategoryContent(categoryData);

      homeWrapper.classList.add('spa-slide-exit');

      await this.delay(450);

      homeWrapper.classList.add('hidden');
      homeWrapper.classList.remove('spa-slide-exit');

      categoryWrapper.classList.remove('hidden');
      categoryWrapper.classList.add('spa-slide-enter');

      await this.delay(450);
      categoryWrapper.classList.remove('spa-slide-enter');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // --- CATEGORY → HOME ---
      categoryWrapper.classList.add('spa-slide-exit-reverse');

      await this.delay(320);

      categoryWrapper.classList.add('hidden');
      categoryWrapper.classList.remove('spa-slide-exit-reverse');

      homeWrapper.classList.remove('hidden');
      homeWrapper.classList.add('spa-slide-enter-reverse');

      await this.delay(350);
      homeWrapper.classList.remove('spa-slide-enter-reverse');

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /**
   * Update category content with new data
   */
  updateCategoryContent(categoryData) {
    const { title, source, sourceValue } = categoryData;
    const isArabic = document.documentElement.lang === 'ar';

    // Update header
    const titleEl = this.categoryContent.querySelector('.spa-category-title');
    if (titleEl) titleEl.textContent = title;

    // Update rose images (use dedicated SPA hidden elements or fall back to any visible ones)
    const roseUpSrc =
      document.querySelector('#spa-rose-up-src')?.src ||
      document.querySelector('[src*="rose-up"]')?.src ||
      '';
    const roseDownSrc =
      document.querySelector('#spa-rose-down-src')?.src ||
      document.querySelector('[src*="rose-down"]')?.src ||
      '';

    const roseUp = this.categoryContent.querySelector('.spa-rose-up');
    const roseDown = this.categoryContent.querySelector('.spa-rose-down');

    if (roseUp && roseUpSrc) roseUp.src = roseUpSrc;
    if (roseDown && roseDownSrc) roseDown.src = roseDownSrc;

    // Update description if available
    const descContainer = this.categoryContent.querySelector(
      '.spa-category-description',
    );
    const descText = descContainer?.querySelector('p');

    const descKey = Object.keys(this.categoryDescriptions).find((key) =>
      title.toLowerCase().includes(key.toLowerCase()),
    );

    if (descKey && descText) {
      const desc = this.categoryDescriptions[descKey];
      descText.textContent = isArabic ? desc.ar : desc.en;
      descContainer.classList.remove('hidden');
    } else {
      descContainer?.classList.add('hidden');
    }

    // Update products list
    const productsContainer = this.categoryContent.querySelector(
      '.spa-products-container',
    );

    // Create new products list element
    productsContainer.innerHTML = `
      <salla-products-list 
        class="flex-1 min-w-0 overflow-auto spa-products-list"
        source="${source}"
        source-value="${sourceValue}">
      </salla-products-list>
    `;

    // Setup empty state handler for this products list
    this.setupEmptyStateHandler();
  }

  /**
   * Setup empty products state handler
   */
  setupEmptyStateHandler() {
    const emptyDesignHTML = `
      <div class="custom-empty-products-wrapper container">
        ${Array(4)
          .fill(
            `
          <div class="custom-empty-products">
            <div class="custom-empty-products__content">
              <div class="custom-empty-products__title">Artwork in Process</div>
              <div class="custom-empty-products__subtitle">Product will be available soon</div>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;

    const checkEmpty = (retries = 10) => {
      const emptyWrapper = this.categoryContent.querySelector(
        '.spa-products-list .s-products-list-placeholder',
      );
      if (emptyWrapper) {
        emptyWrapper.innerHTML = emptyDesignHTML;
        return;
      }
      if (retries > 0) {
        setTimeout(() => checkEmpty(retries - 1), 500);
      }
    };

    setTimeout(() => checkEmpty(), 1000);
  }

  /**
   * Check initial URL state on page load
   */
  checkInitialState() {
    const path = window.location.pathname;

    // If URL suggests a category, load it
    if (this.isCategoryLink(path) && path !== '/') {
      // Wait a bit for menu to load, then check for category
      setTimeout(() => {
        const pathParts = path.split('/').filter(Boolean);
        const slug = pathParts[pathParts.length - 1];

        // Find matching menu item
        const menuLink = document.querySelector(
          `custom-main-menu a[href*="${slug}"]`,
        );
        if (menuLink) {
          const categoryData = this.extractCategoryData(path, menuLink);
          if (categoryData) {
            // Replace current history state
            window.history.replaceState(
              { type: 'category', data: categoryData },
              categoryData.title,
              path,
            );
            this.currentCategoryId = categoryData.sourceValue;
            this.updateCategoryContent(categoryData);
            this.homeContent?.classList.add('hidden');
            this.categoryContent?.classList.remove('hidden');
          }
        }
      }, 500);
    } else {
      // Set initial home state
      window.history.replaceState({ type: 'home' }, '', window.location.href);
    }
  }

  /**
   * Helper: Delay function
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// Initialize SPA Navigation
window.spaNavigation = new SPANavigation();

export default SPANavigation;
