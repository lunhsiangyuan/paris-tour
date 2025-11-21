/**
 * AI 助手 - 景點搜尋建議
 * 整合 OpenAI GPT-4o-mini 提供智能景點推薦
 */

// 全域變數儲存當前建議
window.currentSuggestions = [];

// API 配置 - 使用 Vercel Serverless Functions
const API_BASE_URL = window.location.origin;

/**
 * 取得 AI 景點建議
 */
async function getAISuggestions() {
    const query = document.getElementById('ai-query')?.value || '';
    const cityName = document.getElementById('cityName')?.value || '';

    if (!cityName) {
        showNotification('請先輸入城市名稱', 'warning');
        return;
    }

    // 顯示載入狀態
    const loadingEl = document.getElementById('ai-loading');
    const suggestionsEl = document.getElementById('ai-suggestions');
    const btnEl = document.querySelector('.ai-suggest-btn');

    if (loadingEl) loadingEl.style.display = 'block';
    if (suggestionsEl) suggestionsEl.style.display = 'none';
    if (btnEl) {
        btnEl.disabled = true;
        btnEl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> AI 搜尋中...';
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/ai-suggestions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                city: cityName,
                query: query,
                language: 'zh-TW'
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `API 錯誤: ${response.status}`);
        }

        const result = await response.json();

        if (result.success && result.data) {
            displaySuggestions(result.data);
            showNotification(`成功找到 ${result.data.totalAttractions || result.data.attractions.length} 個景點建議！`, 'success');
        } else {
            throw new Error('API 返回格式錯誤');
        }

    } catch (error) {
        console.error('AI 搜尋失敗:', error);
        showNotification(`AI 搜尋失敗: ${error.message}`, 'error');
    } finally {
        if (loadingEl) loadingEl.style.display = 'none';
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.innerHTML = '<i class="fas fa-magic"></i> 讓 AI 幫我搜尋景點';
        }
    }
}

/**
 * 顯示 AI 建議
 */
function displaySuggestions(data) {
    const container = document.getElementById('suggestions-list');
    if (!container) return;

    container.innerHTML = '';

    const attractions = data.attractions || [];

    if (attractions.length === 0) {
        container.innerHTML = '<p class="no-results">未找到景點建議，請嘗試不同的搜尋條件。</p>';
        return;
    }

    attractions.forEach((attraction, index) => {
        const card = document.createElement('div');
        card.className = 'suggestion-card';
        card.innerHTML = `
            <div class="suggestion-header">
                <h5>
                    <i class="fas fa-${getCategoryIcon(attraction.category)}"></i>
                    ${attraction.name}
                </h5>
                <span class="category-badge ${attraction.category}">${getCategoryName(attraction.category)}</span>
            </div>
            <p class="description">${attraction.description}</p>
            <div class="details">
                <span><i class="fas fa-clock"></i> ${attraction.visitTime}</span>
                <span><i class="fas fa-door-open"></i> ${attraction.openHours}</span>
                ${attraction.estimatedCost ? `<span><i class="fas fa-euro-sign"></i> ${attraction.estimatedCost}</span>` : ''}
            </div>
            <div class="address">
                <i class="fas fa-map-marker-alt"></i> ${attraction.address}
            </div>
            ${attraction.highlights && attraction.highlights.length > 0 ? `
            <div class="highlights">
                <strong>必看亮點：</strong>
                <ul>
                    ${attraction.highlights.map(h => `<li>${h}</li>`).join('')}
                </ul>
            </div>
            ` : ''}
            ${attraction.tips ? `
            <div class="tips">
                <i class="fas fa-lightbulb"></i> <strong>小提示：</strong>${attraction.tips}
            </div>
            ` : ''}
            <div class="actions">
                <button onclick="addSuggestionToForm(${index})" class="btn-add">
                    <i class="fas fa-plus"></i> 加入我的景點
                </button>
            </div>
        `;
        container.appendChild(card);
    });

    // 儲存建議到全域變數
    window.currentSuggestions = attractions;

    // 顯示建議區塊
    document.getElementById('ai-suggestions').style.display = 'block';

    // 滾動到建議區塊
    setTimeout(() => {
        document.getElementById('ai-suggestions').scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }, 100);
}

/**
 * 將單個建議加入表單
 */
function addSuggestionToForm(index) {
    const attraction = window.currentSuggestions[index];
    if (!attraction) return;

    const attractionsList = document.getElementById('attractionsList');
    if (!attractionsList) {
        showNotification('找不到景點列表元素', 'error');
        return;
    }

    const newItem = document.createElement('div');
    newItem.className = 'attraction-item';
    newItem.innerHTML = `
        <div class="attraction-basic">
            <input type="text" name="attractions[]" value="${attraction.name}" placeholder="景點名稱" required>
            <select name="categories[]" required>
                <option value="${attraction.category}" selected>${getCategoryName(attraction.category)}</option>
                <option value="landmark">地標景點</option>
                <option value="museum">博物館</option>
                <option value="food">美食餐廳</option>
                <option value="shopping">購物</option>
                <option value="nature">自然風光</option>
            </select>
            <button type="button" class="remove-btn" onclick="removeAttraction(this)">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="attraction-details">
            <input type="text" name="addresses[]" value="${attraction.address}" placeholder="地址">
            <input type="text" name="hours[]" value="${attraction.openHours}" placeholder="營業時間">
            <textarea name="descriptions[]" placeholder="描述">${attraction.description}</textarea>
            ${attraction.tips ? `<div class="detail-tips"><i class="fas fa-lightbulb"></i> ${attraction.tips}</div>` : ''}
        </div>
    `;
    attractionsList.appendChild(newItem);

    // 顯示成功提示
    showNotification(`已加入：${attraction.name}`, 'success');

    // 更新移除按鈕顯示
    updateRemoveButtons();
}

/**
 * 全部採用建議
 */
function acceptAllSuggestions() {
    if (!window.currentSuggestions || window.currentSuggestions.length === 0) {
        showNotification('沒有可加入的建議', 'warning');
        return;
    }

    window.currentSuggestions.forEach((_, index) => {
        addSuggestionToForm(index);
    });

    showNotification(`已加入 ${window.currentSuggestions.length} 個景點`, 'success');
    clearSuggestions();
}

/**
 * 清除建議
 */
function clearSuggestions() {
    const suggestionsEl = document.getElementById('ai-suggestions');
    const listEl = document.getElementById('suggestions-list');

    if (suggestionsEl) suggestionsEl.style.display = 'none';
    if (listEl) listEl.innerHTML = '';

    window.currentSuggestions = [];
}

/**
 * 取得分類圖標
 */
function getCategoryIcon(category) {
    const icons = {
        landmark: 'landmark',
        museum: 'university',
        food: 'utensils',
        shopping: 'shopping-bag',
        nature: 'tree'
    };
    return icons[category] || 'map-marker-alt';
}

/**
 * 取得分類名稱
 */
function getCategoryName(category) {
    const names = {
        landmark: '地標景點',
        museum: '博物館',
        food: '美食',
        shopping: '購物',
        nature: '自然'
    };
    return names[category] || category;
}

/**
 * 顯示通知訊息
 */
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;

    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };

    notification.innerHTML = `
        <i class="fas fa-${icons[type] || 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(notification);

    // 自動移除
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * 更新移除按鈕顯示狀態
 */
function updateRemoveButtons() {
    const attractionItems = document.querySelectorAll('.attraction-item');
    const removeButtons = document.querySelectorAll('.remove-btn');

    removeButtons.forEach(btn => {
        btn.style.display = attractionItems.length > 1 ? 'flex' : 'none';
    });
}

// 頁面載入完成後初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('AI Assistant loaded');
    updateRemoveButtons();
});
