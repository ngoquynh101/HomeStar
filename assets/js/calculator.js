document.addEventListener("DOMContentLoaded", async function () {
    // 1. Khai báo các biến
    const favoriteRoomList = document.getElementById('favoriteRoomList');
    const resultCards = document.getElementById('resultCards');
    const selectedCountText = document.getElementById('selectedCount');
    const calculateBtn = document.getElementById('calculateBtn');

    const peopleCountInput = document.getElementById('peopleCount');
    const electricityUsageInput = document.getElementById('electricityUsage');
    const waterUsageInput = document.getElementById('waterUsage');

    let allRooms = [];

    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
    };

    // 2. Tải dữ liệu từ JSON và LocalStorage
    try {
        // Load toàn bộ phòng từ file JSON
        const response = await fetch('../assets/data/rooms.json');
        const data = await response.json();
        allRooms = data.rooms;

        // Lấy danh sách ID phòng yêu thích từ LocalStorage (key: "tenant")
        let favoriteIds = JSON.parse(localStorage.getItem("tenant")) || [];
        favoriteIds = favoriteIds.map(String); // Chuyển hết sang String để so sánh

        // Lọc ra các phòng nằm trong danh sách yêu thích
        let favoriteRooms = allRooms.filter(room => favoriteIds.includes(String(room.id)));

        // (Tùy chọn) Nếu chưa có phòng yêu thích nào, lấy tạm 5 phòng để hiển thị
        if (favoriteRooms.length === 0) {
            favoriteRooms = allRooms.slice(0, 5);
        }

        renderFavoriteList(favoriteRooms);

    } catch (error) {
        console.error("Lỗi tải dữ liệu phòng:", error);
    }

    // 3. Hàm hiển thị danh sách phòng bên trái
    function renderFavoriteList(rooms) {
        if (rooms.length === 0) {
            favoriteRoomList.innerHTML = '<p style="padding: 20px; text-align: center; color: #64748b;">Bạn chưa có phòng yêu thích nào.</p>';
            return;
        }

        let html = '';
        rooms.forEach(room => {
            const image = room.media?.images?.[0] || "../assets/images/common/room-default.jpg";
            html += `
                <div class="favorite-room-item">
                    <div class="favorite-room-check">
                        <input type="checkbox" class="room-checkbox" value="${room.id}">
                    </div>
                    <div class="favorite-room-thumb">
                        <img src="${image}" alt="${room.name}">
                    </div>
                    <div class="favorite-room-info">
                        <h3>${room.name}</h3>
                        <p>Địa chỉ: ${room.address.detail}</p>
                        <p>Giá: <b>${formatMoney(room.price)}/tháng</b></p>
                    </div>
                </div>
            `;
        });
        favoriteRoomList.innerHTML = html;

        // Lắng nghe sự kiện thay đổi checkbox
        document.querySelectorAll('.room-checkbox').forEach(cb => {
            cb.addEventListener('change', updateSelectedCount);
        });
    }

    // 4. Cập nhật số lượng phòng đã chọn
    function updateSelectedCount() {
        const checkedBoxes = document.querySelectorAll('.room-checkbox:checked');
        const count = checkedBoxes.length;
        selectedCountText.innerHTML = `<p>Đã chọn: ${count}/6 phòng</p>`;
    }

    // 5. Xử lý khi bấm nút "Tính chi phí"
    calculateBtn.addEventListener('click', function () {
        const selectedCheckboxes = document.querySelectorAll('.room-checkbox:checked');

        if (selectedCheckboxes.length < 2) {
            alert("Vui lòng chọn ít nhất 2 phòng để so sánh chi phí!");
            return;
        }
        if (selectedCheckboxes.length > 6) {
            alert("Chỉ được chọn tối đa 6 phòng!");
            return;
        }

        const people = parseInt(peopleCountInput.value) || 1;
        const electricityUsage = parseFloat(electricityUsageInput.value) || 0;
        const waterUsage = parseFloat(waterUsageInput.value) || 0;

        const selectedRoomIds = Array.from(selectedCheckboxes).map(cb => cb.value);
        const selectedRooms = allRooms.filter(room => selectedRoomIds.includes(String(room.id)));

        renderResults(selectedRooms, people, electricityUsage, waterUsage);
    });

    // 6. Hàm tính toán và hiển thị kết quả (Giữ nguyên logic của bạn, chỉ sửa lỗi chính tả waterType)
    function renderResults(rooms, people, electricityUsage, waterUsage) {
        resultCards.innerHTML = '';

        const roomCosts = rooms.map(room => {
            const electricityPrice = room.utilities.electricity.price;
            const waterType = room.utilities.water.type;
            const waterPrice = room.utilities.water.price;
            const internet = room.utilities.internet;
            const serviceFee = room.utilities.serviceFee;

            const electricityCost = electricityUsage * electricityPrice;

            let waterCost = 0;
            // ⚡ Sửa lỗi chính tả: 'per_usage' thành 'per_unit' (giống bên đăng phòng)
            if (waterType === 'per_unit') {
                waterCost = waterUsage * waterPrice;
            } else {
                waterCost = waterPrice;
            }

            const totalCost = room.price + electricityCost + waterCost + internet + serviceFee;

            return {
                ...room,
                calculated: { electricityCost, waterCost, internet, serviceFee, totalCost }
            };
        });

        const maxCost = Math.max(...roomCosts.map(r => r.calculated.totalCost));
        const minCost = Math.min(...roomCosts.map(r => r.calculated.totalCost));

        roomCosts.forEach(room => {
            const total = room.calculated.totalCost;
            let badgeHtml = '';

            if (total === maxCost) {
                badgeHtml = `<span class="result-card-badge badge-priciest">⚠️ Đắt nhất</span>`;
            } else if (total === minCost) {
                badgeHtml = `<span class="result-card-badge badge-cheapest">🏆 Rẻ nhất</span>`;
            }

            const perPerson = total / people;
            const image = room.media?.images?.[0] || "../assets/images/common/room-default.jpg";

            resultCards.innerHTML += `
                <div class="result-card">
                    <div class="result-card-image">
                        <img src="${image}" alt="${room.name}">
                        ${badgeHtml}
                    </div>
                    <div class="result-card-body">
                        <div class="result-card-header">
                            <h3>${room.name}</h3>
                            <p>Địa chỉ: ${room.address.detail}</p>
                            <p>Giá: <b>${formatMoney(room.price)}/tháng</b> Diện tích: <b>${room.area}m²</b></p>
                        </div>
                        <div class="result-card-cost">
                            <div class="result-card-cost-row">
                                <span class="result-card-cost-label">Tổng chi phí</span>
                                <span class="result-card-cost-value">${formatMoney(total)}</span>
                            </div>
                            <span class="result-card-cost-per-person">
                                ${people} người: <strong>${formatMoney(perPerson)}/người</strong>
                            </span>
                        </div>
                        <div class="result-card-details">
                            <div class="result-card-detail-row"><span>Giá thuê</span><span>${formatMoney(room.price)}</span></div>
                            <div class="result-card-detail-row"><span>Tiền điện (${electricityUsage} kWh)</span><span>${formatMoney(room.calculated.electricityCost)}</span></div>
                            <div class="result-card-detail-row"><span>Tiền nước</span><span>${formatMoney(room.calculated.waterCost)}</span></div>
                            <div class="result-card-detail-row"><span>Internet</span><span>${formatMoney(room.calculated.internet)}</span></div>
                            <div class="result-card-detail-row"><span>Dịch vụ chung</span><span>${formatMoney(room.calculated.serviceFee)}</span></div>
                        </div>
                    </div>
                </div>
            `;
        });
    }
});