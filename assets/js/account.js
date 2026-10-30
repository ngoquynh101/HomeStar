document.addEventListener("DOMContentLoaded", function () {
    // 1. TỰ ĐỘNG HIỂN THỊ TAB TỔNG QUAN KHI F5
    // (Xóa hết các URL rác như #landlord-contacts nếu có)
    if (!window.location.hash || window.location.hash === "") {
        // Mặc định mở tab đầu tiên (Tổng quan)
        const defaultTab = document.querySelector('.account-menu a');
        const defaultSection = document.querySelector('#landlord-overview');

        if (defaultTab && defaultSection) {
            document.querySelectorAll('.account-menu a').forEach(a => a.classList.remove('active'));
            document.querySelectorAll('.account-section').forEach(s => s.classList.remove('active'));

            defaultTab.classList.add('active');
            defaultSection.classList.add('active');
        }
    }
    // Lấy tất cả các link menu và các section nội dung
    const menuLinks = document.querySelectorAll('.account-menu a');
    const sections = document.querySelectorAll('.account-section');

    menuLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault(); // Ngăn trình duyệt nhảy xuống dưới (do href="#...")

            // 1. Xóa class 'active' ở TẤT CẢ các link menu
            menuLinks.forEach(item => item.classList.remove('active'));

            // 2. Thêm class 'active' cho link VỪA ĐƯỢC CLICK (để đổi màu nền)
            this.classList.add('active');

            // 3. Ẩn TẤT CẢ các section nội dung
            sections.forEach(section => section.classList.remove('active'));

            // 4. Lấy ID của section tương ứng từ href (VD: href="#landlord-rooms" -> ID là "landlord-rooms")
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            // 5. Hiển thị section vừa tìm được
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
});

document.getElementById('post-room-section').classList.add('active');