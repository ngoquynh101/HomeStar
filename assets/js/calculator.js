document.addEventListener("DOMContentLoaded", async function () {
    // 1. Khai báo các biến
    const favoriteRoomList = document.getElementById('favoriteRoomList');
    const resultCards = document.getElementById('resultCards');
    const selectedCountText = document.getElementById('selectedCount');
    const calculateBtn = document.getElementById('calculateBtn');

    // Inputs
    const peopleCountInput = document.getElementById('peopleCount');
    const electricityUsageInput = document.getElementById('electricityUsage');
    const waterUsageInput = document.getElementById('waterUsage');

    let allRooms = []; // Biến lưu trữ toàn bộ dữ liệu phòng sau khi load

    // 2. Hàm Format tiền tệ
    const formatMoney = (amount) => {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
    };

    // 3. Tải dữ liệu từ JSON
    try {
        const response = await fetch('../assets/data/rooms.json');
        const data = await response.json();
        allRooms = data.rooms;

        // Hiển thị danh sách phòng yêu thích (giả lập lấy 5 phòng đầu tiên)
        renderFavoriteList(allRooms.slice(0, 5));

    } catch (error) {
        console.error("Lỗi tải dữ liệu phòng:", error);
    }

    // 4. Hàm hiển thị danh sách phòng bên trái
    function renderFavoriteList(rooms) {
        let html = '';
        rooms.forEach(room => {
            html += `
                <div class="favorite-room-item">
                    <div class="favorite-room-check">
                        <!-- Gắn data-id để biết phòng nào được chọn -->
                        <input type="checkbox" class="room-checkbox" value="${room.id}">
                    </div>
                    <div class="favorite-room-thumb">
                        <img src="${room.media.images[0]}" alt="${room.name}">
                    </div>
                    <div class="favorite-room-info">
                        <h3>${room.name}</h3>
                        <p>Địa chỉ: ${room.address.detail}, ${room.address.zone}</p>
                        <p>Giá: <b>${formatMoney(room.price)}/tháng</b> Diện tích: <b>${room.area}m²</b></p>
                    </div>
                </div>
            `;
        });
        favoriteRoomList.innerHTML = html;

        // Lắng nghe sự kiện thay đổi checkbox
        const checkboxes = document.querySelectorAll('.room-checkbox');
        checkboxes.forEach(cb => {
            cb.addEventListener('change', updateSelectedCount);
        });
    }

    // 5. Cập nhật số lượng phòng đã chọn
    function updateSelectedCount() {
        const checkedBoxes = document.querySelectorAll('.room-checkbox:checked');
        const count = checkedBoxes.length;
        selectedCountText.innerHTML = `<p>Đã chọn: ${count}/6 phòng</p>`;
    }

    // 6. Xử lý khi bấm nút "Tính chi phí"
    calculateBtn.addEventListener('click', function () {
        const selectedCheckboxes = document.querySelectorAll('.room-checkbox:checked');

        // Kiểm tra điều kiện chọn phòng
        if (selectedCheckboxes.length < 2) {
            alert("Vui lòng chọn ít nhất 2 phòng để so sánh chi phí!");
            return;
        }
        if (selectedCheckboxes.length > 6) {
            alert("Chỉ được chọn tối đa 6 phòng!");
            return;
        }

        // Lấy các giá trị người dùng nhập
        const people = parseInt(peopleCountInput.value) || 1;
        const electricityUsage = parseFloat(electricityUsageInput.value) || 0;
        const waterUsage = parseFloat(waterUsageInput.value) || 0;

        // Lọc ra các phòng được chọn từ mảng allRooms
        const selectedRoomIds = Array.from(selectedCheckboxes).map(cb => cb.value);
        const selectedRooms = allRooms.filter(room => selectedRoomIds.includes(room.id));

        // Gọi hàm render kết quả
        renderResults(selectedRooms, people, electricityUsage, waterUsage);
    });

    // 7. Hàm tính toán và hiển thị kết quả
    function renderResults(rooms, people, electricityUsage, waterUsage) {
        resultCards.innerHTML = ''; // Xóa kết quả cũ

        // Tính toán chi phí cho từng phòng
        const roomCosts = rooms.map(room => {
            const electricityPrice = room.utilities.electricity.price;
            const waterType = room.utilities.water.type;
            const waterPrice = room.utilities.water.price;
            const internet = room.utilities.internet;
            const serviceFee = room.utilities.serviceFee;

            // Tính tiền điện, nước
            const electricityCost = electricityUsage * electricityPrice;

            let waterCost = 0;
            if (waterType === 'per_usage') {
                waterCost = waterUsage * waterPrice;
            } else {
                waterCost = waterPrice; // Nếu là cố định (VNĐ/tháng)
            }

            // Tổng chi phí
            const totalCost = room.price + electricityCost + waterCost + internet + serviceFee;

            return {
                ...room, // Copy toàn bộ thông tin phòng
                calculated: {
                    electricityCost,
                    waterCost,
                    internet,
                    serviceFee,
                    totalCost
                }
            };
        });

        // Tìm phòng đắt nhất và rẻ nhất để gắn nhãn
        const maxCost = Math.max(...roomCosts.map(r => r.calculated.totalCost));
        const minCost = Math.min(...roomCosts.map(r => r.calculated.totalCost));

        // Render từng thẻ kết quả
        roomCosts.forEach(room => {
            const total = room.calculated.totalCost;
            let badgeHtml = '';

            if (total === maxCost) {
                badgeHtml = `<span class="result-card-badge badge-priciest">⚠️ Đắt nhất</span>`;
            } else if (total === minCost) {
                badgeHtml = `<span class="result-card-badge badge-cheapest">🏆 Rẻ nhất</span>`;
            }

            // Tính tiền mỗi người
            const perPerson = total / people;

            let html = `
                <div class="result-card">
                    <div class="result-card-image">
                        <img src="${room.media.images[0]}" alt="${room.name}">
                        ${badgeHtml}
                    </div>
                    <div class="result-card-body">
                        <div class="result-card-header">
                            <h3>${room.name}</h3>
                            <p>Địa chỉ: ${room.address.detail}, ${room.address.zone}</p>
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
                            <div class="result-card-detail-row">
                                <span>Giá thuê</span>
                                <span>${formatMoney(room.price)}</span>
                            </div>
                            <div class="result-card-detail-row">
                                <span>Tiền điện (${electricityUsage} kWh)</span>
                                <span>${formatMoney(room.calculated.electricityCost)}</span>
                            </div>
                            <div class="result-card-detail-row">
                                <span>Tiền nước</span>
                                <span>${formatMoney(room.calculated.waterCost)}</span>
                            </div>
                            <div class="result-card-detail-row">
                                <span>Internet</span>
                                <span>${formatMoney(room.calculated.internet)}</span>
                            </div>
                            <div class="result-card-detail-row">
                                <span>Dịch vụ chung</span>
                                <span>${formatMoney(room.calculated.serviceFee)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            resultCards.innerHTML += html;
        });
    }
});