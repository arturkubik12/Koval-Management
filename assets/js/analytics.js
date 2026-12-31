let id = 'G-8SKK22ML30';

export function loadAnalytics() {
  let tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.append(tag);

  window.dataLayer = window.dataLayer || [];
  // gtag needs the real arguments object, a rest array won't work
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', id);
}
