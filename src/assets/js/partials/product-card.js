import BasePage from '../base-page';
class ProductCard extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    // Parse product data
    this.product = this.product || JSON.parse(this.getAttribute('product'));

    if (window.app?.status === 'ready') {
      this.onReady();
    } else {
      document.addEventListener('theme::ready', () => this.onReady());
    }
  }

  onReady() {
    this.cartIcon = salla.url.asset('images/cart2.jpg');
    this.fitImageHeight = salla.config.get('store.settings.product.fit_type');
    this.placeholder = salla.url.asset(
      salla.config.get('theme.settings.placeholder'),
    );
    this.getProps();

    this.source = salla.config.get('page.slug');

    salla.lang.onLoaded(() => {
      // Language
      this.remained = salla.lang.get('pages.products.remained');
      this.donationAmount = salla.lang.get('pages.products.donation_amount');
      this.startingPrice = salla.lang.get('pages.products.starting_price');
      this.addToCart = salla.lang.get('pages.cart.add_to_cart');
      this.outOfStock = salla.lang.get('pages.products.out_of_stock');

      // re-render to update translations
      this.render();
    });

    this.render();
  }

  initCircleBar() {
    let qty = this.product.quantity,
      total = this.product.quantity > 100 ? this.product.quantity * 2 : 100,
      roundPercent = (qty / total) * 100,
      bar = this.querySelector('.s-product-card-content-pie-svg-bar'),
      strokeDashOffsetValue = 100 - roundPercent;
    bar.style.strokeDashoffset = strokeDashOffsetValue;
  }

  formatDate(date) {
    let d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  getPriceFormat(price) {
    if (!price || price == 0) {
      return salla.config.get('store.settings.product.show_price_as_dash')
        ? '-'
        : '';
    }

    return salla.money(price);
  }

  getProductPrice() {
    let price = '';
    if (this.product.is_on_sale) {
      price = `<div class="s-product-card-sale-price mt-1.5">
                <h4>${this.getPriceFormat(this.product.sale_price)}</h4>
                <span>${this.getPriceFormat(this.product?.regular_price)}</span>
              </div>`;
    } else if (this.product.starting_price) {
      price = `<div class="s-product-card-starting-price mt-1.5">
                  <p>${this.startingPrice}</p>
                  <h4> ${this.getPriceFormat(
                    this.product?.starting_price,
                  )} </h4>
              </div>`;
    } else {
      price = `<h4 class="s-product-card-price mt-1.5">${this.getPriceFormat(
        this.product?.price,
      )}</h4>`;
    }

    return price;
  }

  getAddButtonLabel() {
    if (this.product.has_preorder_campaign) {
      return salla.lang.get('pages.products.pre_order_now');
    }

    if (this.product.status === 'sale' && this.product.type === 'booking') {
      return salla.lang.get('pages.cart.book_now');
    }

    if (this.product.status === 'sale') {
      return salla.lang.get('pages.cart.add_to_cart');
    }

    if (this.product.type !== 'donating') {
      return salla.lang.get('pages.products.out_of_stock');
    }

    // donating
    return salla.lang.get('pages.products.donation_exceed');
  }

  getProps() {
    /**
     *  Horizontal card.
     */
    this.horizontal = this.hasAttribute('horizontal');

    /**
     *  Support shadow on hover.
     */
    this.shadowOnHover = this.hasAttribute('shadowOnHover');

    /**
     *  Hide add to cart button.
     */
    this.hideAddBtn = this.hasAttribute('hideAddBtn');

    /**
     *  Full image card.
     */
    this.fullImage = this.hasAttribute('fullImage');

    /**
     *  Minimal card.
     */
    this.minimal = this.hasAttribute('minimal');

    /**
     *  Special card.
     */
    this.isSpecial = this.hasAttribute('isSpecial');

    /**
     *  Show quantity.
     */
    this.showQuantity = this.hasAttribute('showQuantity');
  }

  escapeHTML(str = '') {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  render() {
    this.classList.add('s-product-card-entry');
    this.setAttribute('id', this.product.id);
    !this.horizontal && !this.fullImage && !this.minimal
      ? this.classList.add('s-product-card-vertical')
      : '';
    this.horizontal && !this.fullImage && !this.minimal
      ? this.classList.add('s-product-card-horizontal')
      : '';
    this.fitImageHeight && !this.isSpecial && !this.fullImage && !this.minimal
      ? this.classList.add('s-product-card-fit-height')
      : '';
    this.isSpecial ? this.classList.add('s-product-card-special') : '';
    this.fullImage ? this.classList.add('s-product-card-full-image') : '';
    this.minimal ? this.classList.add('s-product-card-minimal') : '';
    this.product?.donation ? this.classList.add('s-product-card-donation') : '';
    this.shadowOnHover ? this.classList.add('s-product-card-shadow') : '';
    this.product?.is_out_of_stock
      ? this.classList.add('s-product-card-out-of-stock')
      : '';
    this.isInWishlist =
      !salla.config.isGuest() &&
      salla.storage
        .get('salla::wishlist', [])
        .includes(Number(this.product.id));
    this.innerHTML = `
        <div class="s-product-card-image">
          <a href="${this.product?.url}" aria-label="${this.escapeHTML(
            this.product?.image?.alt || this.product.name,
          )}">
           <img 
              class="s-product-card-image-${
                salla.url.is_placeholder(this.product?.image?.url)
                  ? 'contain'
                  : this.fitImageHeight
                    ? this.fitImageHeight
                    : 'cover'
              } lazy"
              src="${this.placeholder}"
              alt="${this.escapeHTML(
                this.product?.image?.alt || this.product.name,
              )}"
              data-src="${
                this.product?.image?.url || this.product?.thumbnail || ''
              }"
            />

            ${
              this.product?.is_out_of_stock
                ? `<div class="absolute bottom-0 ltr:left-0 px-2.5 py-1 text-sm text-white bg-black/40">
                  ${this.outOfStock}
                </div>`
                : ``
            }
            ${
              !this.product?.is_out_of_stock && this.product?.promotion_title
                ? `<div class="absolute bottom-0 ltr:left-0 px-2.5 py-1 text-sm text-white bg-yellow-400/50">${this.product.promotion_title}</div>`
                : ``
            }
          </a>
        </div>

        <div class="s-product-card-content flex gap-2 justify-between items-start">
          <div class="s-product-card-content-main flex-1 text-center">
            ${
              this.product?.subtitle && !this.minimal
                ? `<p class="s-product-card-content-subtitle font-medium text-xs">${this.product?.subtitle}</p>`
                : ``
            }
            <h3 class="s-product-card-content-title line-clamp-2" title="${this.product?.name}">
              <a href="${this.product?.url}">${this.product?.name}</a>
            </h3>

            <div class="s-product-card-content-sub flex flex-col items-center">
              ${
                this.product?.rating
                  ? `<salla-rating-stars value="${this.product.rating.stars}" reviews="${this.product.rating.count}" size="mini"></salla-rating-stars>`
                  : ''
              }
              ${this.getProductPrice()}
            </div>
          </div>


                    ${
                      !this.hideAddBtn
                        ? `<div class="s-product-card-content-footer">
              <salla-add-product-button
                product-id="${this.product.id}"
                product-status="${this.product.status}"
                product-type="${this.product.type}">
                    <img src="${this.cartIcon}" alt="cart" class="w-6 h-6"/>
              </salla-add-product-button>
            </div>`
                        : ``
                    }
        </div>
      `;

    this.querySelectorAll('[name="donating_amount"]').forEach((element) => {
      element.addEventListener('input', (e) => {
        e.target
          .closest('.s-product-card-content')
          .querySelector('salla-add-product-button')
          .setAttribute('donating-amount', e.target.value);
      });
    });

    document.lazyLoadInstance?.update(this.querySelectorAll('.lazy'));

    if (this.product?.quantity && this.isSpecial) {
      this.initCircleBar();
    }
  }
}

customElements.define('custom-salla-product-card', ProductCard);
