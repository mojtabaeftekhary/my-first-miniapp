// ================ تنظیمات اولیه ================
let tg = window.Telegram.WebApp;
tg.expand(); // تمام صفحه کردن اپ

// ================ متغیرهای اصلی ================
let userData = {
    telegramId: null,
    firstName: '',
    lastName: '',
    joinDate: null,
    registered: false
};

// کلید ذخیره سازی در localStorage
const STORAGE_KEY = 'miniapp_user_data';

// ================ المنت‌های صفحه ================
const screens = {
    intro: document.getElementById('intro-screen'),
    register: document.getElementById('register-screen'),
    dashboard: document.getElementById('dashboard-screen')
};

const elements = {
    firstName: document.getElementById('first-name'),
    lastName: document.getElementById('last-name'),
    registerBtn: document.getElementById('register-btn'),
    refreshBtn: document.getElementById('refresh-btn'),
    displayName: document.getElementById('display-name'),
    userId: document.getElementById('user-id'),
    joinDate: document.getElementById('join-date'),
    accountAge: document.getElementById('account-age'),
    rewardAmount: document.getElementById('reward-amount')
};

// ================ توابع کمکی ================

// تغییر صفحه
function showScreen(screenName) {
    Object.keys(screens).forEach(key => {
        screens[key].classList.remove('active');
    });
    screens[screenName].classList.add('active');
}

// ذخیره اطلاعات کاربر
function saveUserData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
}

// بارگذاری اطلاعات کاربر
function loadUserData() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        userData = JSON.parse(saved);
        return true;
    }
    return false;
}

// محاسبه سن اکانت به روز
function calculateAccountAge(joinDate) {
    if (!joinDate) return { years: 0, months: 0, days: 0 };
    
    const join = new Date(joinDate);
    const now = new Date();
    
    let years = now.getFullYear() - join.getFullYear();
    let months = now.getMonth() - join.getMonth();
    let days = now.getDate() - join.getDate();
    
    if (days < 0) {
        months--;
        days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    
    if (months < 0) {
        years--;
        months += 12;
    }
    
    return { years, months, days };
}

// محاسبه پاداش بر اساس سن اکانت
function calculateReward(accountAge) {
    const TOKEN_PER_YEAR = 1000;
    return accountAge.years * TOKEN_PER_YEAR + Math.floor(accountAge.months * (TOKEN_PER_YEAR / 12));
}

// نمایش اطلاعات در داشبورد
function updateDashboard() {
    if (!userData.registered) return;
    
    // نمایش نام
    elements.displayName.textContent = `${userData.firstName} ${userData.lastName}`;
    elements.userId.textContent = userData.telegramId;
    
    // تاریخ عضویت
    if (userData.joinDate) {
        const joinDate = new Date(userData.joinDate);
        elements.joinDate.textContent = joinDate.toLocaleDateString('fa-IR');
        
        // محاسبه سن اکانت
        const age = calculateAccountAge(userData.joinDate);
        elements.accountAge.textContent = `${age.years} سال، ${age.months} ماه، ${age.days} روز`;
        
        // محاسبه و نمایش پاداش
        const reward = calculateReward(age);
        elements.rewardAmount.textContent = `${reward.toLocaleString()} توکن`;
    }
}

// گرفتن اطلاعات از تلگرام
function getTelegramUserInfo() {
    const tgUser = tg.initDataUnsafe?.user;
    
    if (tgUser) {
        userData.telegramId = tgUser.id;
        
        // تاریخ عضویت (این یک تخمین است چون تلگرام تاریخ عضویت را نمی‌دهد)
        // برای تست، یک تاریخ تصادفی در نظر می‌گیریم
        const randomDays = Math.floor(Math.random() * 1000) + 500; // بین 500 تا 1500 روز پیش
        const joinDate = new Date();
        joinDate.setDate(joinDate.getDate() - randomDays);
        userData.joinDate = joinDate.toISOString();
        
        return true;
    }
    
    return false;
}

// ================ رویدادها ================

// ثبت نام کاربر
function handleRegistration() {
    const firstName = elements.firstName.value.trim();
    const lastName = elements.lastName.value.trim();
    
    if (!firstName || !lastName) {
        tg.showAlert('لطفاً نام و نام خانوادگی خود را وارد کنید!');
        return;
    }
    
    // ذخیره اطلاعات
    userData.firstName = firstName;
    userData.lastName = lastName;
    userData.registered = true;
    
    saveUserData();
    
    // رفتن به داشبورد
    showScreen('dashboard');
    updateDashboard();
    
    // بازخورد لمسی
    tg.HapticFeedback.notificationOccurred('success');
}

// ================ اجرای اولیه ================

// وقتی صفحه لود می‌شود
window.addEventListener('load', function() {
    
    // اول صفحه اینترو را نشان بده
    showScreen('intro');
    
    // بعد از 2 ثانیه، بررسی کن کاربر قبلاً ثبت نام کرده یا نه
    setTimeout(function() {
        
        // اول از تلگرام اطلاعات بگیر
        const hasTelegramUser = getTelegramUserInfo();
        
        if (!hasTelegramUser) {
            tg.showAlert('لطفاً اپلیکیشن را از طریق تلگرام باز کنید!');
            return;
        }
        
        // ببین قبلاً ثبت نام کرده؟
        const hasSavedData = loadUserData();
        
        if (hasSavedData && userData.registered) {
            // اگه قبلاً ثبت نام کرده، برو به داشبورد
            showScreen('dashboard');
            updateDashboard();
            
            // یه نوتیفیکیشن خوش‌آمدگویی
            tg.HapticFeedback.impactOccurred('light');
        } else {
            // اگه اولین باره، برو به صفحه ثبت نام
            showScreen('register');
        }
        
    }, 2000); // 2 ثانیه صبر کن (برای نمایش اینترو)
    
    // رویداد دکمه ثبت نام
    elements.registerBtn.addEventListener('click', handleRegistration);
    
    // رویداد دکمه بروزرسانی
    elements.refreshBtn.addEventListener('click', function() {
        updateDashboard();
        tg.HapticFeedback.impactOccurred('light');
        tg.showAlert('اطلاعات با موفقیت بروزرسانی شد!');
    });
    
});
