// 导航栏滚动效果
window.addEventListener('scroll', () => {
    const nav = document.querySelector('nav');
    if (window.scrollY > 100) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// 移动端导航栏
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav-links');
const navLinks = document.querySelectorAll('.nav-links li');

burger.addEventListener('click', () => {
    // 切换导航菜单
    nav.classList.toggle('nav-active');
    
    // 菜单项动画
    navLinks.forEach((link, index) => {
        if (link.style.animation) {
            link.style.animation = '';
        } else {
            link.style.animation = `navLinkFade 0.5s ease forwards ${index / 7 + 0.3}s`;
        }
    });
    
    // 汉堡图标动画
    burger.classList.toggle('toggle');
});

// 平滑滚动
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
        
        // 如果是移动端，点击链接后关闭导航菜单
        if (nav.classList.contains('nav-active')) {
            nav.classList.remove('nav-active');
            burger.classList.remove('toggle');
            navLinks.forEach(link => {
                link.style.animation = '';
            });
        }
    });
});

// 添加瀑布流分类说明注释
// 作品集分类:
// - all: 所有作品
// - city: 城市风光 (cs开头文件)
// - landscape: 自然风光 (fg开头文件)
// - documentary: 纪实摄影 (js开头文件)
// - other: 人像、动物、静物 (rx, dw, jw开头文件)

// 作品集瀑布流和筛选
document.addEventListener('DOMContentLoaded', () => {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    const portfolioGrid = document.querySelector('.portfolio-grid');
    
    // 等待所有图片加载完成
    const allImages = document.querySelectorAll('.portfolio-item img');
    let loadedImagesCount = 0;
    
    allImages.forEach(img => {
        if (img.complete) {
            loadedImagesCount++;
            if (loadedImagesCount === allImages.length) {
                // 所有图片已加载完成
                adjustLayout();
            }
        } else {
            img.addEventListener('load', () => {
                loadedImagesCount++;
                if (loadedImagesCount === allImages.length) {
                    // 所有图片已加载完成
                    adjustLayout();
                }
            });
            
            // 处理图片加载失败的情况
            img.addEventListener('error', () => {
                loadedImagesCount++;
                if (loadedImagesCount === allImages.length) {
                    adjustLayout();
                }
            });
        }
    });
    
    // 筛选功能
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // 移除所有按钮的active类
            filterBtns.forEach(btn => {
                btn.classList.remove('active');
            });
            
            // 添加当前按钮的active类
            btn.classList.add('active');
            
            // 获取筛选类别
            const filterValue = btn.getAttribute('data-filter');
            
            // 筛选作品
            portfolioItems.forEach(item => {
                // 先重置所有项目的显示状态
                item.style.display = 'none';
                
                // 根据筛选条件显示项目
                if (filterValue === 'all' || item.classList.contains(filterValue)) {
                    item.style.display = 'block';
                }
            });
            
            // 筛选后重新调整布局
            setTimeout(adjustLayout, 100);
        });
    });
    
    // 调整布局函数 - 当窗口改变大小时重新计算
    function adjustLayout() {
        // 如果您想添加更多的瀑布流布局优化，可以在这里实现
        // 例如确保每列高度尽可能平均等
    }
    
    // 窗口大小改变时重新调整布局
    window.addEventListener('resize', adjustLayout);
});

// 作品点击放大查看
const portfolioItems = document.querySelectorAll('.portfolio-item');
portfolioItems.forEach(item => {
    item.addEventListener('click', () => {
        const imgSrc = item.querySelector('img').getAttribute('src');
        const title = item.querySelector('h3').textContent;
        const description = item.querySelector('p').textContent;
        
        // 创建模态框
        const modal = document.createElement('div');
        modal.classList.add('portfolio-modal');
        
        modal.innerHTML = `
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <img src="${imgSrc}" alt="${title}">
                <h3>${title}</h3>
                <p>${description}</p>
            </div>
        `;
        
        // 添加模态框到页面
        document.body.appendChild(modal);
        
        // 关闭模态框
        const closeModal = document.querySelector('.close-modal');
        closeModal.addEventListener('click', () => {
            modal.remove();
        });
        
        // 点击模态框外部关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    });
});

// 添加CSS动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes navLinkFade {
        from {
            opacity: 0;
            transform: translateX(50px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    .toggle .line1 {
        transform: rotate(-45deg) translate(-5px, 6px);
    }
    
    .toggle .line2 {
        opacity: 0;
    }
    
    .toggle .line3 {
        transform: rotate(45deg) translate(-5px, -6px);
    }
    
    .portfolio-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1001;
    }
    
    .modal-content {
        position: relative;
        background-color: white;
        max-width: 800px;
        width: 90%;
        padding: 20px;
        border-radius: 8px;
    }
    
    .close-modal {
        position: absolute;
        top: 10px;
        right: 15px;
        font-size: 24px;
        cursor: pointer;
    }
    
    .modal-content img {
        width: 100%;
        border-radius: 4px;
        margin-bottom: 15px;
    }
`;

document.head.appendChild(style);

// AOS 初始化（如果需要加载更多动画效果）
// 可以考虑添加 AOS (Animate On Scroll) 库来实现更多的滚动动画效果
// https://github.com/michalsnik/aos 