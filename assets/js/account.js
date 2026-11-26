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

document.addEventListener("DOMContentLoaded", function () {
    // Lấy các phần tử cần thiết
    const radioPerUnit = document.querySelector('input[name="waterType"][value="per_unit"]');
    const radioFixed = document.querySelector('input[name="waterType"][value="fixed"]');
    const waterPerUnitGroup = document.getElementById("waterPerUnitGroup");
    const waterFixedGroup = document.getElementById("waterFixedGroup");

    // Hàm xử lý ẩn/hiện
    function toggleWaterPrice() {
        if (radioFixed.checked) {
            // Nếu chọn "Cố định" -> Hiện ô Tiền nước tháng, Ẩn ô Giá nước m3
            waterPerUnitGroup.style.display = "none";
            waterFixedGroup.style.display = "block";
        } else {
            // Nếu chọn "Theo số" -> Hiện ô Giá nước m3, Ẩn ô Tiền nước tháng
            waterPerUnitGroup.style.display = "block";
            waterFixedGroup.style.display = "none";
        }
    }

    // Gắn sự kiện 'change' cho cả 2 nút radio
    if (radioPerUnit && radioFixed) {
        radioPerUnit.addEventListener("change", toggleWaterPrice);
        radioFixed.addEventListener("change", toggleWaterPrice);
    }
});


// Lấy các phần tử
const nextStep1 = document.getElementById('nextStep1');
const nextStep2 = document.getElementById('nextStep2');
const prevStep2 = document.getElementById('prevStep2');
const prevStep3 = document.getElementById('prevStep3');

const step1 = document.getElementById('poststep1');
const step2 = document.getElementById('postStep2');
const step3 = document.getElementById('postStep3');

// Hàm cập nhật thanh tiến trình (Step Bar)
function updateProgressBar(activeStep) {
    // Xóa active ở tất cả các bước
    document.querySelectorAll('.post-step').forEach(el => el.classList.remove('active'));
    // Thêm active cho bước hiện tại
    document.querySelector(`.post-step[data-step="${activeStep}"]`).classList.add('active');
}

// CHUYỂN CÁC BƯỚC TRONG FORM ĐĂNG PHÒNG
// --- BƯỚC 1 -> BƯỚC 2 (Tiếp tục) ---
nextStep1.addEventListener('click', function () {
    // Kiểm tra các trường bắt buộc ở bước 1
    const requiredFields = step1.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(function (field) {
        if (!field.checkValidity()) {
            field.reportValidity();
            isValid = false;
        }
    });

    if (!isValid) return; // Dừng nếu chưa nhập đủ

    // Chuyển giao diện
    step1.classList.remove('active');
    step2.classList.add('active');

    // Cập nhật thanh tiến trình
    updateProgressBar(2);
});

// --- BƯỚC 2 -> BƯỚC 1 (Quay lại) ---
prevStep2.addEventListener('click', function () {
    step2.classList.remove('active');
    step1.classList.add('active');

    updateProgressBar(1);
});

// --- BƯỚC 2 -> BƯỚC 3 (Tiếp tục) ---
nextStep2.addEventListener('click', function () {
    // (Tùy chọn) Kiểm tra xem đã chọn ảnh chưa nếu bạn muốn bắt buộc
    // const hasImages = document.getElementById('roomImages').files.length > 0;
    // if (!hasImages) { alert('Vui lòng chọn ít nhất 1 ảnh!'); return; }

    step2.classList.remove('active');
    step3.classList.add('active');

    updateProgressBar(3);
});

// --- BƯỚC 3 -> BƯỚC 2 (Quay lại) ---
prevStep3.addEventListener('click', function () {
    step3.classList.remove('active');
    step2.classList.add('active');

    updateProgressBar(2);
});