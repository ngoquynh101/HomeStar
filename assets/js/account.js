document.addEventListener("DOMContentLoaded", function () {
    /* XỬ LÝ CHUYỂN TAB (DASHBOARD) */
    const menuLinks = document.querySelectorAll('.account-menu a');
    const sections = document.querySelectorAll('.account-section');

    // Kiểm tra nếu URL không có # (lần đầu vào trang) thì mở tab Tổng quan
    if (!window.location.hash || window.location.hash === "") {
        const defaultTab = document.querySelector('.account-menu a');
        const defaultId = defaultTab.getAttribute('href');
        const defaultSection = document.querySelector(defaultId);

        if (defaultTab && defaultSection) {
            menuLinks.forEach(a => a.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            defaultTab.classList.add('active');
            defaultSection.classList.add('active');
        }
    }

    // Bắt sự kiện click vào menu
    menuLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault(); // Chặn nhảy trang

            // Đổi màu menu
            menuLinks.forEach(item => item.classList.remove('active'));
            this.classList.add('active');

            // Ẩn tất cả nội dung, hiện nội dung được chọn
            sections.forEach(section => section.classList.remove('active'));
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });


    /*  XỬ LÝ ĐÓNG/MỞ FORM ĐĂNG PHÒNG (POPUP) */
    const openBtn = document.getElementById('openPostRoomBtn');
    const closeBtn = document.getElementById('closePostRoomBtn');
    const postRoomSection = document.getElementById('post-room-section');

    // Mở form khi bấm nút "+ Đăng phòng"
    if (openBtn && postRoomSection) {
        openBtn.addEventListener('click', function () {
            postRoomSection.classList.add('active');
        });
    }

    // Đóng form khi bấm nút "X"
    if (closeBtn && postRoomSection) {
        closeBtn.addEventListener('click', function () {
            postRoomSection.classList.remove('active');
        });
    }

    // Đóng form khi bấm ra ngoài vùng đen mờ
    if (postRoomSection) {
        postRoomSection.addEventListener('click', function (e) {
            if (e.target === postRoomSection) {
                postRoomSection.classList.remove('active');
            }
        });
    }
});