(() => {
  const elem = document.getElementById("customTableBgImgTop");

  if (elem) {
    const observer = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            elem.classList.add("customTable__bgImg--animated");
            observer.unobserve(elem);
          }
        });
      },
      {
        root: null,
        threshold: 0, // хоч 1px елемента
        rootMargin: "0px 0px 100px 0px", // додаємо 200px знизу
      }
    );
    observer.observe(elem);
  }
  if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
    const animatedCards = document.querySelectorAll(".animatedCards__card");
    animatedCards.forEach((card) => {
      card.addEventListener("click", () => {
        animatedCards.forEach((otherCard) => {
          if (otherCard !== card) {
            otherCard.style.transform = "rotateY(0deg)";
            otherCard.classList.remove("is-flipped");
          }
        });
        if (card.style.transform === "rotateY(-180deg)") {
          card.style.transform = "rotateY(0)";
          card.classList.remove("is-flipped");
        } else {
          card.style.transform = "rotateY(-180deg)";
          card.classList.add("is-flipped");
        }
      });
    });
  }
})();

function toggleAccordion(button) {
  const content = button.nextElementSibling;
  const img = button.querySelector(".accordion__img");

  const isOpened = content.classList.contains("accordion__panel--opened");
  const accordionBar = document.querySelector(".accordion__topBack");
  if (isOpened) {
    // Перед згортанням встановлюємо поточну висоту
    content.style.maxHeight = content.scrollHeight + "px";
    content.style.overflow = "hidden";

    // Примусово оновлюємо layout, щоб браузер "побачив" max-height
    void content.offsetHeight;

    // Згортання
    content.style.maxHeight = "0px";
    content.style.opacity = "0";

    // Слухаємо кінець анімації
    const onClose = function (e) {
      if (e.propertyName === "max-height") {
        content.classList.remove("accordion__panel--opened");
        content.style.maxHeight = null;
        content.removeEventListener("transitionend", onClose);
      }
    };
    content.addEventListener("transitionend", onClose);

    img.src = "/img/btnImg__1.svg";
    accordionBar.classList.remove("accordion__topBack--opened");
  } else {
    // Розгортання
    content.classList.add("accordion__panel--opened");
    content.style.maxHeight = content.scrollHeight + "px";
    content.style.opacity = "1";
    content.style.overflow = "hidden";

    // Після анімації знімаємо обмеження по висоті
    const onOpen = function (e) {
      if (e.propertyName === "max-height") {
        content.style.maxHeight = "none";
        content.removeEventListener("transitionend", onOpen);
      }
    };
    content.addEventListener("transitionend", onOpen);

    img.src = "/img/btnImg__2.svg";
    accordionBar.classList.add("accordion__topBack--opened");
  }
}