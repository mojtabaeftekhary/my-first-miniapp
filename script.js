// این کدها بعد از لود شدن صفحه اجرا می‌شوند
window.addEventListener('load', function() {
    
    // ارتباط با تلگرام
    let tg = window.Telegram.WebApp;
    
    // اپلیکیشن را تمام صفحه کن
    tg.expand();
    
    // گرفتن اطلاعات کاربر از تلگرام
    let user = tg.initDataUnsafe?.user;
    
    // اگر کاربر وجود داشت، اسمش را نشان بده
    if (user) {
        let userNameElement = document.getElementById('user-name');
        userNameElement.textContent = `خوش آمدی ${user.first_name} ${user.last_name || ''}!`;
    }
    
    // گرفتن دکمه از صفحه
    let button = document.getElementById('main-button');
    
    // گرفتن محل نمایش پیغام
    let messageElement = document.getElementById('message');
    
    // وقتی کاربر دکمه را می‌زند چه اتفاقی بیفتد
    button.addEventListener('click', function() {
        // نمایش پیغام
        messageElement.textContent = 'دکمه رو زدی! آفرین 🎉';
        
        // همچنین می‌توانیم به تلگرام بگوییم که کاربر دکمه را زده
        tg.HapticFeedback.impactOccurred('medium');
        
        // بعد از ۳ ثانیه پیغام را پاک کن
        setTimeout(function() {
            messageElement.textContent = '';
        }, 3000);
    });
    
    // پایان بارگذاری صفحه
    console.log('اپلیکیشن با موفقیت بارگذاری شد!');
    
});