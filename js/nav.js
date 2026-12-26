// 移动菜单切换
      const mobileMenuBtn = document.getElementById("mobileMenuBtn");
      const navMenu = document.getElementById("navMenu");

      mobileMenuBtn.addEventListener("click", () => {
        navMenu.classList.toggle("active");
      });

      // 点击导航链接后自动收起移动端菜单
      document.querySelectorAll("#navMenu .nav-link").forEach(link => {
        link.addEventListener("click", () => {
          navMenu.classList.remove("active");
        });
      });
