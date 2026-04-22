import 'lite-youtube-embed';
import BasePage from './base-page';
import Fslightbox from 'fslightbox';
window.fslightbox = Fslightbox;

class Product extends BasePage {
  onReady() {
    app.watchElements({
      totalPrice: '.total-price',
      productWeight: '.product-weight',
      beforePrice: '.before-price',
      startingPriceTitle: '.starting-price-title',
    });

    this.initProductOptionValidations();
    this.initDescriptionAccordion();

    this.fetchProductComments();
  }

  async fetchProductComments() {
    const pathname = window.location.pathname;
    const productId = pathname.split('/p').pop();
    if (!productId) return;

    const res = await salla.api.comment.getComments(
      'product',
      productId,
      1,
      20,
    );

    if (!res.data || !res.data.length) return;

    let commentsArea;

    if (window.innerWidth < 768) {
      commentsArea = app.element('#comments-area-mobile');
    } else {
      commentsArea = app.element('#comments-area-desktop');
    }

    console.log(commentsArea, '#####');
    console.log(res.data, '#####');
    if (!commentsArea) return;

    if (res.data.length === 0) {
      const emptyState = document.createElement('div');
      emptyState.classList.add('empty-state');
      emptyState.innerHTML = `
        <p class="text-center text-gray-500
        ">${salla.lang.getLocale() == 'en' ? 'No comments yet. Be the first to share your opinion.' : 'لا توجد تعليقات بعد. كن أول من يشارك رأيه'}</p>
      `;
      commentsArea.appendChild(emptyState);
    } else {
      res.data.forEach((comment) => {
        const {} = comment;
        const commentElement = document.createElement('div');
        commentElement.classList.add('v-comment');

        commentElement.innerHTML = `
          <div class="flex justify-between items-center mb-2 px-4">
            <div class="flex gap-0.5">
              <img class="w-16 h-16 rounded-full" src=${salla.url.asset('images/comment_avatar.png')} />
              <span class="self-end font-bold text-sm mb-1.5">${comment.name}</span>
            </div>
            <img class="w-7 h-6 mx-5" src=${salla.url.asset('images/quto.png')} />
          </div>
          ${
            comment.stars === 0
              ? `<div class="flex gap-2 items-baseline px-4">
                <salla-rating-stars value=${comment.stars}></salla-rating-stars>
                <p class="text-xs font-bold text-[#83AC74]">${salla.lang.getLocale() == 'en' ? 'Verified Purchase' : 'شراء موثوق'}</p>
              </div>`
              : ``
          }
          <p class="text-primary font-bold text-[13px] leading-4 px-4">${comment.text}</p>
        `;

        commentsArea.appendChild(commentElement);
      });
    }
  }

  initDescriptionAccordion() {
    const article = document.querySelector('.article--main');
    if (!article) return;

    const children = Array.from(article.children);
    if (!children.length) return;

    const sections = [];
    let current = null;

    for (const el of children) {
      const isAccordionTitle =
        el.tagName === 'H2' &&
        el.children.length === 1 &&
        el.children[0].tagName === 'STRONG';

      const isSeparator =
        el.tagName === 'P' &&
        (el.innerHTML.trim() === '<br>' || el.innerHTML.trim() === '<br/>');

      if (isAccordionTitle) {
        current = {
          type: 'accordion',
          title: el.querySelector('strong').textContent,
          items: [],
        };
        sections.push(current);
      } else if (isSeparator && current && current.type === 'accordion') {
        current = null;
      } else if (current && current.type === 'accordion') {
        current.items.push(el);
      } else {
        if (!current || current.type !== 'text') {
          current = { type: 'text', items: [] };
          sections.push(current);
        }
        current.items.push(el);
      }
    }

    const hasAccordion = sections.some((s) => s.type === 'accordion');
    if (!hasAccordion) return;

    let html = '';
    sections.forEach((section, index) => {
      if (section.type === 'text') {
        section.items.forEach((el) => {
          html += el.outerHTML;
        });
      } else {
        const bodyHTML = section.items.map((el) => el.outerHTML).join('');
        html += `
          <div class="desc-accordion">
            <button class="desc-accordion__trigger" aria-expanded="false" aria-controls="desc-acc-${index}">
              <span>${section.title}</span>
              <span class="desc-accordion__icon"></span>
            </button>
            <div class="desc-accordion__body" id="desc-acc-${index}">
              ${bodyHTML}
            </div>
          </div>
        `;
      }
    });

    article.innerHTML = html;

    article.querySelectorAll('.desc-accordion__trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        trigger.setAttribute('aria-expanded', String(!expanded));
      });
    });
  }

  initProductOptionValidations() {
    document
      .querySelector('.product-form')
      ?.addEventListener('change', function () {
        this.reportValidity() && salla.product.getPrice(new FormData(this));
      });
  }

  initImagesZooming() {
    // skip if the screen is not desktop or if glass magnifier
    // is already crated for the image before
    const imageZoom = document.querySelector(
      '.image-slider .magnify-wrapper.swiper-slide-active .img-magnifier-glass',
    );
    if (window.innerWidth < 1024 || imageZoom) return;
    setTimeout(() => {
      // set delay after the resizing is done, start creating the glass
      // to create the glass in the proper position
      const image = document.querySelector(
        '.image-slider .swiper-slide-active img',
      );
      zoom(image?.id, 2);
    }, 250);

    document
      .querySelector('salla-slider.details-slider')
      .addEventListener('slideChange', (e) => {
        // set delay till the active class is ready
        setTimeout(() => {
          const imageZoom = document.querySelector(
            '.image-slider .swiper-slide-active .img-magnifier-glass',
          );

          // if the zoom glass is already created skip
          if (window.innerWidth < 1024 || imageZoom) return;
          const image = document.querySelector(
            '.image-slider .magnify-wrapper.swiper-slide-active img',
          );
          zoom(image?.id, 2);
        }, 250);
      });
  }

  registerEvents() {
    salla.event.on('product::price.updated.failed', () => {
      app.element('.price-wrapper').classList.add('hidden');
      app.element('.out-of-stock').classList.remove('hidden');
      app.anime('.out-of-stock', { scale: [0.88, 1] });
    });
    salla.product.event.onPriceUpdated((res) => {
      app.element('.out-of-stock').classList.add('hidden');
      app.element('.price-wrapper').classList.remove('hidden');

      let data = res.data,
        is_on_sale = data.has_sale_price && data.regular_price > data.price;

      app.startingPriceTitle?.classList.add('hidden');

      app.productWeight.forEach((el) => {
        el.innerHTML = data.weight || '';
      });
      app.totalPrice.forEach((el) => {
        el.innerHTML = salla.money(data.price);
      });
      app.beforePrice.forEach((el) => {
        el.innerHTML = salla.money(data.regular_price);
      });

      app.toggleClassIf(
        '.price_is_on_sale',
        'showed',
        'hidden',
        () => is_on_sale,
      );
      app.toggleClassIf(
        '.starting-or-normal-price',
        'hidden',
        'showed',
        () => is_on_sale,
      );

      app.anime('.total-price, .product-weight', { scale: [0.88, 1] });
    });

    app.onClick(
      '#btn-show-more',
      (e) =>
        app.all('#more-content', (div) => {
          e.target.classList.add('is-expanded');
          div.style = `max-height:${div.scrollHeight}px`;
        }) || e.target.remove(),
    );
  }
}

Product.initiateWhenReady(['product.single']);
