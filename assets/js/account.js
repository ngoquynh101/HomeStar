// 1. XỬ LÝ CHUYỂN TAB (DASHBOARD) VÀ POPUP

document.addEventListener("DOMContentLoaded", function () {
    const menuLinks = document.querySelectorAll('.account-menu a');
    const sections = document.querySelectorAll('.account-section');

    // Hàm chuyển đến một phần nội dung
    function activateSection(targetSection) {
        if (!targetSection) return;
        sections.forEach(section => section.classList.remove('active'));
        targetSection.classList.add('active');

        menuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + targetSection.id) {
                link.classList.add('active');
            }
        });
    }

    // Xác định tab cần mở khi tải trang
    const hashSection = window.location.hash ? document.querySelector(window.location.hash) : null;
    const defaultSection = document.querySelector(menuLinks[0]?.getAttribute('href'));

    if (hashSection && hashSection.classList.contains('account-section')) {
        activateSection(hashSection);
    } else {
        activateSection(defaultSection);
    }

    // Xử lý click menu bên trái và link Xem tất cả
    const tabLinks = document.querySelectorAll('.account-menu a, .dashboard-block .section-header a[href^="#"]');
    tabLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (!targetSection || !targetSection.classList.contains('account-section')) return;
            e.preventDefault();
            activateSection(targetSection);
        });
    });

    // Xử lý đóng/mở form đăng phòng (popup)
    const openBtn = document.getElementById('openPostRoomBtn');
    const closeBtn = document.getElementById('closePostRoomBtn');
    const postRoomSection = document.getElementById('post-room-section');

    if (openBtn && postRoomSection) {
        openBtn.addEventListener('click', function () {
            // 1. Xóa trạng thái đang sửa (nếu có)
            window.currentEditingRoomId = null;

            // 2. Reset toàn bộ form về trạng thái trắng
            document.getElementById('postRoomForm').reset();

            // 3. Đổi lại tiêu đề popup
            document.querySelector('.post-room-header h1').innerText = "Đăng phòng cho thuê";

            // 4. Đưa form về Bước 1
            document.getElementById('poststep1').classList.add('active');
            document.getElementById('postStep2').classList.remove('active');
            document.getElementById('postStep3').classList.remove('active');
            document.querySelectorAll('.post-step').forEach(el => el.classList.remove('active'));
            document.querySelector('.post-step[data-step="1"]').classList.add('active');

            // 5. Hiển thị popup
            postRoomSection.classList.add('active');
        });
    }

    // Đóng form khi bấm nút "X"
    if (closeBtn && postRoomSection) {
        closeBtn.addEventListener('click', function () {
            postRoomSection.classList.remove('active');
            window.currentEditingRoomId = null; // Reset biến ID
            document.getElementById('postRoomForm').reset(); // Xóa trắng form
        });
    }

    // Đóng form khi bấm ra ngoài vùng đen mờ
    if (postRoomSection) {
        postRoomSection.addEventListener('click', function (e) {
            if (e.target === postRoomSection) {
                postRoomSection.classList.remove('active');
                window.currentEditingRoomId = null; // Reset biến ID
                document.getElementById('postRoomForm').reset(); // Xóa trắng form
            }
        });
    }

});

// 2. XỬ LÝ CHỌN LOẠI NƯỚC (RADIO)
document.addEventListener("DOMContentLoaded", function () {
    const radioPerUnit = document.querySelector('input[name="waterType"][value="per_unit"]');
    const radioFixed = document.querySelector('input[name="waterType"][value="fixed"]');
    const waterPerUnitGroup = document.getElementById("waterPerUnitGroup");
    const waterFixedGroup = document.getElementById("waterFixedGroup");

    // Hàm ẩn/hiện ô giá nước
    function toggleWaterPrice() {
        if (radioFixed.checked) {
            waterPerUnitGroup.style.display = "none";
            waterFixedGroup.style.display = "block";
        } else {
            waterPerUnitGroup.style.display = "block";
            waterFixedGroup.style.display = "none";
        }
    }

    if (radioPerUnit && radioFixed) {
        radioPerUnit.addEventListener("change", toggleWaterPrice);
        radioFixed.addEventListener("change", toggleWaterPrice);
    }
});

// 3. XỬ LÝ CÁC BƯỚC TRONG FORM ĐĂNG PHÒNG
const nextStep1 = document.getElementById('nextStep1');
const nextStep2 = document.getElementById('nextStep2');
const prevStep2 = document.getElementById('prevStep2');
const prevStep3 = document.getElementById('prevStep3');

const step1 = document.getElementById('poststep1');
const step2 = document.getElementById('postStep2');
const step3 = document.getElementById('postStep3');

// Hàm cập nhật thanh tiến trình (Step Bar)
function updateProgressBar(activeStep) {
    document.querySelectorAll('.post-step').forEach(el => el.classList.remove('active'));
    document.querySelector(`.post-step[data-step="${activeStep}"]`).classList.add('active');
}

if (nextStep1 && step1 && step2) {
    nextStep1.addEventListener('click', function () {
        // Kiểm tra thủ công (Bỏ qua thuộc tính required của HTML)
        const title = document.getElementById('roomTitle').value.trim();
        const desc = document.getElementById('roomDescription').value.trim();
        const address = document.getElementById('roomAddress').value.trim();
        const price = document.getElementById('roomPrice').value.trim();

        if (!title || !desc || !address || !price) {
            alert("Vui lòng điền đầy đủ các thông tin có dấu * (Tiêu đề, Mô tả, Địa chỉ, Giá thuê)!");
            return; // Dừng lại nếu thiếu
        }

        // Nếu đã đủ thì chuyển bước

        step1.classList.remove('active');
        step2.classList.add('active');
        updateProgressBar(2);
    });
}

if (prevStep2 && step2 && step1) {
    prevStep2.addEventListener('click', function () {
        step2.classList.remove('active');
        step1.classList.add('active');
        updateProgressBar(1);
    });
}

if (nextStep2 && step2 && step3) {
    nextStep2.addEventListener('click', function () {
        step2.classList.remove('active');
        step3.classList.add('active');
        updateProgressBar(3);
    });
}

if (prevStep3 && step3 && step2) {
    prevStep3.addEventListener('click', function () {
        step3.classList.remove('active');
        step2.classList.add('active');
        updateProgressBar(2);
    });
}

// 4. XỬ LÝ LƯU THÔNG TIN CÁ NHÂN & ĐĂNG XUẤT
document.addEventListener("DOMContentLoaded", function () {
    // Lưu thông tin chủ trọ
    const currentUser = JSON.parse(
        localStorage.getItem("homestar_current_user") || "null"
    );

    if (!currentUser) return;

    // Tạo khóa riêng theo ID tài khoản
    const landlordKey = `landlordProfile_${currentUser.id}`;
    const tenantKey = `tenantProfile_${currentUser.id}`;

    // Lưu thông tin chủ trọ
    const saveLandlordBtn = document.getElementById('saveProfileBtn');

    if (saveLandlordBtn) {
        const savedData = JSON.parse(localStorage.getItem(landlordKey) || "null");

        document.getElementById('profName').value = savedData?.name || currentUser.name;
        document.getElementById('profEmail').value = savedData?.email || currentUser.email;
        document.getElementById('profPhone').value = savedData?.phone || '';
        document.getElementById('profAddress').value = savedData?.address || '';
        document.getElementById('profBio').value = savedData?.bio || '';

        saveLandlordBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const newProfile = {
                name: document.getElementById('profName').value,
                email: document.getElementById('profEmail').value,
                phone: document.getElementById('profPhone').value,
                address: document.getElementById('profAddress').value,
                bio: document.getElementById('profBio').value
            };

            localStorage.setItem(landlordKey, JSON.stringify(newProfile));
            alert("Đã lưu thay đổi thông tin Chủ trọ!");
        });
    }

    // Lưu thông tin người thuê
    const saveTenantBtn = document.getElementById('saveTenantBtn');

    if (saveTenantBtn) {
        const currentUser = JSON.parse(
            localStorage.getItem("homestar_current_user") || "null"
        );

        if (!currentUser) return;

        const tenantKey = `tenantProfile_${currentUser.id}`;

        const savedTenant = JSON.parse(
            localStorage.getItem(tenantKey) || "null"
        );

        document.getElementById('tenantName').value =
            savedTenant?.name || currentUser.name;

        document.getElementById('tenantEmail').value =
            savedTenant?.email || currentUser.email;

        document.getElementById('tenantPhone').value =
            savedTenant?.phone || '';

        document.getElementById('tenantAddress').value =
            savedTenant?.address || '';

        document.getElementById('tenantDob').value =
            savedTenant?.dob || '';

        saveTenantBtn.addEventListener('click', function (e) {
            e.preventDefault();

            const newTenant = {
                name: document.getElementById('tenantName').value,
                email: document.getElementById('tenantEmail').value,
                phone: document.getElementById('tenantPhone').value,
                address: document.getElementById('tenantAddress').value,
                dob: document.getElementById('tenantDob').value
            };

            localStorage.setItem(
                tenantKey,
                JSON.stringify(newTenant)
            );

            alert("Đã lưu thay đổi thông tin Người thuê!");
        });
    }

    // Đăng xuất
    const logoutBtns = [document.getElementById('logoutBtn'), document.getElementById('logoutTenantBtn')];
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

// 5. HIỂN THỊ THÔNG TIN USER LÊN SIDEBAR
document.addEventListener("DOMContentLoaded", function () {
    const currentUser = JSON.parse(
        localStorage.getItem("homestar_current_user") || "null"
    );

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    // Hiển thị tên tài khoản
    const accountName = document.getElementById("accountName");
    const accountRole = document.getElementById("accountRole");
    const tenantGreeting = document.getElementById("tenantGreeting");

    if (accountName) {
        accountName.textContent = currentUser.name;
    }

    if (accountRole) {
        accountRole.textContent =
            currentUser.role === "tenant"
                ? "Người tìm phòng"
                : "Chủ trọ";
    }

    if (tenantGreeting) {
        tenantGreeting.textContent = currentUser.name;
    }

    // Hiển thị ảnh đại diện
    const avatar = document.getElementById("tenantSidebarAvatar");

    if (avatar && currentUser.avatar) {
        avatar.src = currentUser.avatar;
    }
});

// Hàm đăng xuất dự phòng
function logout() {
    localStorage.removeItem("homestar_current_user");
    window.location.href = "login.html";
}

// 6. RENDER DANH SÁCH PHÒNG (DÀNH CHO CHỦ TRỌ)
async function renderManagementRooms() {
    const container = document.getElementById('managementRoomList');
    if (!container) return;

    try {
        const response = await fetch('../assets/data/rooms.json');
        const data = await response.json();

        let html = '';
        data.rooms.forEach(room => {
            const statusClass = room.status.isAvailable ? 'available' : 'rented';
            const statusText = room.status.isAvailable ? 'Đang trống' : 'Đã cho thuê';
            const priceFormatted = new Intl.NumberFormat('vi-VN').format(room.price) + 'đ/tháng';
            const detailUrl = `product_detail.html?id=${room.id}`;

            html += `
                <div class="management-room" data-id="${room.id}">
                    <a href="${detailUrl}" class="management-room-link">
                        <div class="management-room-image">
                            <img src="${room.media.images[0]}" alt="${room.name}">
                        </div>
                        <div class="management-room-info">
                            <h3>${room.name}</h3>
                            <p>Địa chỉ: ${room.address.detail}, ${room.address.zone}</p>
                            <p>Giá: <b>${priceFormatted}</b> Diện tích: <b>${room.area}m²</b></p>
                            <span class="status ${statusClass}">${statusText}</span>
                        </div>
                    </a>
                    <div class="management-actions">
                        <button onclick="openEditRoom('${room.id}')">Sửa</button>
                        <button onclick="confirmDelete('${room.id}')">Xóa</button>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;

    } catch (error) {
        console.error("Lỗi load dữ liệu phòng:", error);
        container.innerHTML = '<p style="color:red;">Không thể tải danh sách phòng. Vui lòng kiểm tra lại file JSON.</p>';
    }
}

// 7. RENDER PHÒNG TRỐNG LÊN DASHBOARD
async function renderOverviewRooms() {
    const container = document.getElementById('overviewRoomList');
    if (!container) return;

    try {
        const response = await fetch('../assets/data/rooms.json');
        const data = await response.json();

        const availableRooms = data.rooms.filter(room => room.status.isAvailable).slice(0, 3);

        let html = '';
        availableRooms.forEach(room => {
            const priceFormatted = new Intl.NumberFormat('vi-VN').format(room.price) + 'đ/tháng';
            const detailUrl = `product_detail.html?id=${room.id}`;

            html += `
                <a href="${detailUrl}" class="room-card-link">
                    <article class="room-card">
                        <div class="room-image">
                            <img src="${room.media.images[0]}" alt="${room.name}">
                        </div>
                        <div class="room-info">
                            <h3>${room.name}</h3>
                            <p>Địa chỉ: ${room.address.detail}, ${room.address.zone}</p>
                            <p>Giá: <b>${priceFormatted}</b> Diện tích: <b>${room.area}m²</b></p>
                        </div>
                    </article>
                </a>
            `;
        });
        container.innerHTML = html;
    } catch (error) {
        console.error("Lỗi load phòng tổng quan:", error);
    }
}

// Gọi hàm render khi trang tải xong
document.addEventListener("DOMContentLoaded", () => {
    renderManagementRooms();
    renderOverviewRooms();
});

// 8. XỬ LÝ SỬA PHÒNG
async function openEditRoom(roomId) {
    try {
        const popup = document.getElementById('post-room-section');
        popup.classList.add('active');
        document.querySelector('.post-room-header h1').innerText = "Sửa thông tin phòng";

        document.getElementById('poststep1').classList.add('active');
        document.getElementById('postStep2').classList.remove('active');
        document.getElementById('postStep3').classList.remove('active');
        document.querySelectorAll('.post-step').forEach(el => el.classList.remove('active'));
        document.querySelector('.post-step[data-step="1"]').classList.add('active');

        const response = await fetch('../assets/data/rooms.json');
        const data = await response.json();
        const roomData = data.rooms.find(room => room.id === roomId);

        if (!roomData) {
            alert("Không tìm thấy thông tin phòng!");
            return;
        }

        document.getElementById('roomTitle').value = roomData.name || '';
        document.getElementById('roomDescription').value = roomData.description || '';
        document.getElementById('roomAddress').value = roomData.address.detail || '';
        document.getElementById('roomArea').value = roomData.area || '';
        document.getElementById('roomPrice').value = roomData.price || '';
        document.getElementById('electricityPrice').value = roomData.utilities.electricity.price || '';
        document.getElementById('internetFee').value = roomData.utilities.internet || 0;
        document.getElementById('serviceFee').value = roomData.utilities.serviceFee || 0;

        const waterType = roomData.utilities.water.type;
        const waterPrice = roomData.utilities.water.price;
        const radioPerUnit = document.querySelector('input[name="waterType"][value="per_unit"]');
        const radioFixed = document.querySelector('input[name="waterType"][value="fixed"]');
        const groupPerUnit = document.getElementById('waterPerUnitGroup');
        const groupFixed = document.getElementById('waterFixedGroup');

        if (waterType === 'fixed') {
            radioFixed.checked = true;
            groupFixed.style.display = 'block';
            groupPerUnit.style.display = 'none';
            document.getElementById('waterFixedPrice').value = waterPrice || '';
        } else {
            radioPerUnit.checked = true;
            groupPerUnit.style.display = 'block';
            groupFixed.style.display = 'none';
            document.getElementById('waterPrice').value = waterPrice || '';
        }

        window.currentEditingRoomId = roomId;

    } catch (error) {
        console.error("Lỗi khi lấy dữ liệu phòng:", error);
        alert("Không thể tải thông tin phòng. Vui lòng thử lại!");
    }
}


// 9. XỬ LÝ SUBMIT FORM ĐĂNG/SỬA PHÒNG
document.addEventListener("DOMContentLoaded", () => {
    const postRoomForm = document.getElementById('postRoomForm');
    if (postRoomForm) {
        postRoomForm.addEventListener('submit', function (e) {
            e.preventDefault();

            if (window.currentEditingRoomId) {
                alert("Đã cập nhật thông tin phòng thành công! (Lưu tạm vào bộ nhớ)");
                document.getElementById('post-room-section').classList.remove('active');
                window.currentEditingRoomId = null;
            } else {
                alert("Đã đăng phòng mới thành công! (Lưu tạm vào bộ nhớ)");
                document.getElementById('post-room-section').classList.remove('active');
            }
        });
    }
});

// 10. LỌC PHÒNG (ĐANG TRỐNG / ĐÃ CHO THUÊ)
function filterRooms(status, btnElement) {
    const rooms = document.querySelectorAll('.management-room');
    rooms.forEach(room => {
        const statusSpan = room.querySelector('.status');
        if (!statusSpan) return;
        const isAvailable = statusSpan.classList.contains('available');
        const isRented = statusSpan.classList.contains('rented');

        if (status === 'all' || (status === 'available' && isAvailable) || (status === 'rented' && isRented)) {
            room.style.display = 'flex';
        } else {
            room.style.display = 'none';
        }
    });

    const buttons = btnElement.parentElement.querySelectorAll('button');
    buttons.forEach(btn => btn.classList.remove('active'));
    btnElement.classList.add('active');
}