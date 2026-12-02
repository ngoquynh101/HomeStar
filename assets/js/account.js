document.addEventListener("DOMContentLoaded", function () {

    /* XỬ LÝ CHUYỂN TAB (DASHBOARD) */
    const menuLinks = document.querySelectorAll('.account-menu a');
    const sections = document.querySelectorAll('.account-section');

    // Hàm chuyển đến một phần nội dung
    function activateSection(targetSection) {
        if (!targetSection) return;

        // Ẩn tất cả nội dung
        sections.forEach(section => section.classList.remove('active'));

        // Hiện nội dung được chọn
        targetSection.classList.add('active');

        // Cập nhật trạng thái menu bên trái
        menuLinks.forEach(link => {
            link.classList.remove('active');

            if (link.getAttribute('href') === '#' + targetSection.id) {
                link.classList.add('active');
            }
        });
    }

    // Xác định tab cần mở khi tải trang
    const hashSection = window.location.hash
        ? document.querySelector(window.location.hash)
        : null;

    const defaultSection = document.querySelector(
        menuLinks[0]?.getAttribute('href')
    );

    // Ưu tiên tab theo URL nếu hợp lệ, nếu không thì mở Tổng quan
    if (hashSection && hashSection.classList.contains('account-section')) {
        activateSection(hashSection);
    } else {
        activateSection(defaultSection);
    }

    // Xử lý click menu bên trái và link Xem tất cả
    const tabLinks = document.querySelectorAll(
        '.account-menu a, .dashboard-block .section-header a[href^="#"]'
    );

    tabLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            // Chỉ xử lý link trỏ đến account-section
            if (!targetSection || !targetSection.classList.contains('account-section')) {
                return;
            }

            e.preventDefault();
            activateSection(targetSection);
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

// Hàm mở Popup Đăng phòng (Dùng chung cho cả Đăng mới và Sửa)
function openPostRoomPopup(isEdit = false, roomData = null) {
    const popup = document.getElementById('post-room-section');

    // Hiển thị popup
    popup.classList.add('active');

    // Reset form nếu là đăng mới
    if (!isEdit) {
        document.getElementById('postRoomForm').reset();
        // Chuyển về bước 1
        document.getElementById('poststep1').classList.add('active');
        document.getElementById('postStep2').classList.remove('active');
        document.getElementById('postStep3').classList.remove('active');
        // Reset thanh tiến trình...
    } else {
        // NẾU LÀ SỬA: Điền dữ liệu cũ vào form
        // (Bạn cần lấy data từ đâu đó, ví dụ từ API hoặc từ biến toàn cục)
        // Ví dụ giả lập data:
        /*
        document.getElementById('roomTitle').value = roomData.title;
        document.getElementById('roomDescription').value = roomData.description;
        document.getElementById('roomAddress').value = roomData.address;
        document.getElementById('roomPrice').value = roomData.price;
        // ... điền các trường khác
        */
    }
}

// Hàm riêng cho nút Sửa
function openEditRoom(roomId) {
    // 1. Gọi API lấy thông tin phòng theo roomId (nếu cần)
    // fetch(`/api/rooms/${roomId}`).then(res => res.json()).then(data => {
    //     openPostRoomPopup(true, data);
    // });

    // 2. Nếu đã có sẵn data ở client, gọi trực tiếp:
    openPostRoomPopup(true);

    // Thay đổi tiêu đề popup thành "Sửa thông tin phòng" (nếu muốn)
    document.querySelector('.post-room-header h1').innerText = "Sửa thông tin phòng";
}

// Hàm riêng cho nút Xem (nếu bạn muốn hiện popup chi tiết khác)
function openRoomDetail(roomId) {
    // Nếu bạn có một popup chi tiết phòng riêng, hãy gọi nó ở đây.
    // Còn không, có thể dùng openPostRoomPopup(true) để xem lại thông tin.
    alert("Chức năng xem chi tiết phòng ID: " + roomId);
}

/*-- XỬ LÝ BẤM NÚT ĐANG TRỐNG/ĐÃ CHO THUÊ --*/
// Hàm xử lý lọc phòng
function filterRooms(status, btnElement) {
    // 1. Lấy tất cả thẻ phòng
    const rooms = document.querySelectorAll('.management-room');

    // 2. Lặp qua từng phòng để ẩn/hiện
    rooms.forEach(room => {
        const statusSpan = room.querySelector('.status');
        if (!statusSpan) return;

        const isAvailable = statusSpan.classList.contains('available');
        const isRented = statusSpan.classList.contains('rented');

        // Kiểm tra điều kiện
        if (status === 'all' ||
            (status === 'available' && isAvailable) ||
            (status === 'rented' && isRented)) {
            room.style.display = 'flex'; // Hiển thị
        } else {
            room.style.display = 'none'; // Ẩn
        }
    });

    // 3. Đổi màu nút đang được chọn
    // Lấy tất cả các nút trong cùng thẻ cha
    const buttons = btnElement.parentElement.querySelectorAll('button');
    buttons.forEach(btn => btn.classList.remove('active')); // Xóa active của tất cả
    btnElement.classList.add('active'); // Thêm active cho nút vừa bấm
}

document.addEventListener("DOMContentLoaded", function () {

    // 1: XỬ LÝ CHO CHỦ TRỌ (LANDLORD)

    const saveLandlordBtn = document.getElementById('saveProfileBtn');

    if (saveLandlordBtn) {
        // Load dữ liệu cũ
        const savedData = JSON.parse(localStorage.getItem('landlordProfile'));
        if (savedData) {
            document.getElementById('profName').value = savedData.name;
            document.getElementById('profEmail').value = savedData.email;
            document.getElementById('profPhone').value = savedData.phone;
            document.getElementById('profAddress').value = savedData.address;
            document.getElementById('profBio').value = savedData.bio;
        }

        // Sự kiện lưu
        saveLandlordBtn.addEventListener('click', function (e) {
            e.preventDefault();
            const newProfile = {
                name: document.getElementById('profName').value,
                email: document.getElementById('profEmail').value,
                phone: document.getElementById('profPhone').value,
                address: document.getElementById('profAddress').value,
                bio: document.getElementById('profBio').value
            };
            localStorage.setItem('landlordProfile', JSON.stringify(newProfile));
            alert("Đã lưu thay đổi thông tin Chủ trọ!");
        });
    }

    // 2: XỬ LÝ CHO NGƯỜI THUÊ (TENANT) 
    const saveTenantBtn = document.getElementById('saveTenantBtn');

    if (saveTenantBtn) {
        // Load dữ liệu cũ
        const savedTenant = JSON.parse(localStorage.getItem('tenantProfile'));
        if (savedTenant) {
            document.getElementById('tenantName').value = savedTenant.name;
            document.getElementById('tenantEmail').value = savedTenant.email;
            document.getElementById('tenantPhone').value = savedTenant.phone;
            document.getElementById('tenantAddress').value = savedTenant.address;
            document.getElementById('tenantDob').value = savedTenant.dob;
        }

        // Sự kiện lưu
        saveTenantBtn.addEventListener('click', function (e) {
            e.preventDefault();
            const newTenant = {
                name: document.getElementById('tenantName').value,
                email: document.getElementById('tenantEmail').value,
                phone: document.getElementById('tenantPhone').value,
                address: document.getElementById('tenantAddress').value,
                dob: document.getElementById('tenantDob').value
            };
            localStorage.setItem('tenantProfile', JSON.stringify(newTenant));
            alert("Đã lưu thay đổi thông tin Người thuê!");
        });
    }

    // 3: XỬ LÝ ĐĂNG XUẤT (DÙNG CHUNG)
    const logoutBtns = [
        document.getElementById('logoutBtn'),
        document.getElementById('logoutTenantBtn')
    ];

    logoutBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();

                if (confirm("Bạn có chắc chắn muốn đăng xuất không?")) {
                    localStorage.removeItem("homestar_current_user");
                    window.location.href = '../index.html';
                }
            });
        }
    });
});

document.addEventListener("DOMContentLoaded", function () {
    const currentUser = JSON.parse(
        localStorage.getItem("homestar_current_user")
    );

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const accountName = document.getElementById("accountName");
    const accountRole = document.getElementById("accountRole");

    if (accountName) {
        accountName.textContent = currentUser.name;
    }

    if (accountRole) {
        accountRole.textContent =
            currentUser.role === "tenant"
                ? "Người tìm phòng"
                : "Chủ trọ";
    }
});

function logout() {
    localStorage.removeItem("homestar_current_user");
    window.location.href = "login.html";
}