const navLinks = document.querySelectorAll(".nav-link");
const lessonCards = document.querySelectorAll(".lesson-card");

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
      // إزالة التمييز عن جميع الروابط والبطاقات
          navLinks.forEach((item) => item.classList.remove("active"));
              lessonCards.forEach((card) => card.classList.remove("highlighted"));

                  // تفعيل الرابط المختار
                      link.classList.add("active");

                          // تمييز بطاقة الدرس المقابلة
                              const targetId = link.getAttribute("href").replace("#", "");
                                  const targetCard = document.getElementById(targetId);
                                      if (targetCard) {
                                            targetCard.classList.add("highlighted");
                                                }
                                                  });
                                                  });
                                                  