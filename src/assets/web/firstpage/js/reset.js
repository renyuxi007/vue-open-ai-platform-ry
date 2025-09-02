; (function (win) {
    // var tid;
    function refreshRem() {
        let designSize = 1920; // 设计图尺寸
        let html = document.documentElement;
        let wW = html.clientWidth;// 窗口宽度
        if (wW < 1024) {
            designSize = 750
        }
        let rem = wW * 100 / designSize;

        document.documentElement.style.fontSize = rem + 'px';
    }

    win.addEventListener('resize', function () {

        // clearTimeout(tid);
        // tid = setTimeout(refreshRem, 100);
        refreshRem()
    }, false);
    win.addEventListener('pageshow', function (e) {

        if (e.persisted) {
            // clearTimeout(tid);
            // tid = setTimeout(refreshRem, 100);
            refreshRem()
        }
    }, false);

    refreshRem();


})(window);

$(function () {
    $(window).scroll(function(){   //开始监听滚动条
        var top = $(document).scrollTop();  //滚动条距离顶部的高度
        let designSize = 1920; // 设计图尺寸
        let html = document.documentElement;
        let wW = html.clientWidth;// 窗口宽度
        if (wW < 1024) {
            designSize = 750
        } else {
            if (top >= 790) {
                $(".navbox").css('background', 'rgba(0,0,0,0.5)')
            } else {
                $(".navbox").css('background', 'rgba(0,0,0,0.2)')
            }
        }

    })
    let navflag = false
    $("#navicon").click(function () {
        if (navflag) {
            navflag = false
            $(".phoneNav").css("left", "-100%")
        } else {
            navflag = true
            $(".phoneNav").css("left", "0")
        }
    })
})