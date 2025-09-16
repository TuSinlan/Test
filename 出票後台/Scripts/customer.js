//#region 朱哥PubJs
// 從檔案路徑，以TXT的格式讀取檔案 --可用來將範本檔讀入到變數中，提供自斷產生網頁使用
function LoadTextFile(aFilePath) {
    var rdate = new Date();
    var ms = rdate.getMilliseconds();
    var sRes = "";

    $.ajax({
        async: false,
        url: aFilePath + "?" + ms,
        dataType: 'text',
        success: function (data) {
            // 在这里处理读取到的文件内容
            //console.log("window.data:" + data);
            sRes = data;
        }
    });
    return sRes;
} // func
// 帶入變數程式碼
function CombineTmptData(aDataObjArr, aDataTmpt) {
    //console.log("CombineTmptData: Begin");
    var aCombineData = "";
    if (JSONLength(aDataObjArr) > 0) {
        jQuery.each(aDataObjArr, function (indexType, itemType) {
            window.LoopIndex = indexType;
            ResPut = PutParamObj(aDataTmpt, itemType);
            // 增加預設的陣列index 
            ResPut = SetTmptVar(ResPut, "_index", indexType);
            //console.log("ResPut:" + ResPut);
            aSrc = { str: ResPut };
            ResParse = ParseTmptItems(aSrc, "[[", "]]");
            //console.log("ResParse:" + ResParse);
            aCombineData += ResParse;
        })
    };
    //console.log("CombineTmptData: End");
    return aCombineData;
}
// 計算Json 元素個數
function JSONLength(obj) {
    var size = 0, key;
    for (key in obj) {
        if (obj.hasOwnProperty(key)) size++;
    }
    return size;
};
// 將組成參數的"物件"塞進"範本"裡面 (Tmpt)
function PutParamObj(aTmpt, aObj, aLeadWord) {
    aLeadWord = checkDefVal(aLeadWord, "");
    var sHtml = aTmpt;
    if (aObj != {}) {
        $.each(aObj, function (key, value) {
            //console.log("PutParamObj: " + key + " : " + value);
            sHtml = SetTmptVar(sHtml, aLeadWord + key, value);
        });
    } 
    return sHtml;
}// func
function checkDefVal(aVar, aVal) {
    return aVar = ((typeof aVar) == 'undefined') ? aVal : aVar;
}
function SetTmptVar(aTmpt, aVar, aVal) {
    // 多加一個空白讓<div>不會因為全空就不顯示 造成排版錯亂 >> 換放入範本擋做效果
    //if ((aVal == null) || (aVal == "")) aVal = "&nbsp";
    //aValAll = '#_' + aVar + '#';
    //re = / aValAll /;
    //return aTmpt.replace('#_' + aVar + '#', aVal);

    try {
        //console.log("SetTmptVar--aTmpt: " + aTmpt)
        //console.log("SetTmptVar--aVar: " + aVar)
        //console.log("SetTmptVar--aVal: " + aVal)
        // 主要替換
        var re = new RegExp('#_' + aVar + '#', 'gi');
        var sRes = aTmpt.replace(re, aVal);

        //// 將TR 替換回來 (為了防止Loading HTML產生BUG)
        //re = new RegExp('TR1', 'gi');
        //sRes = sRes.replace(re, 'TR');
        //// 將TD 替換回來 (為了防止Loading HTML產生BUG)
        //re = new RegExp('TD1', 'gi');
        //sRes = sRes.replace(re, 'TD');
        //// 將DIV 替換回來 (為了防止Loading HTML產生BUG)
        //re = new RegExp('DIV1', 'gi');
        //sRes = sRes.replace(re, 'DIV');
        //// 將INPUT 替換回來 (為了防止Loading HTML產生BUG)
        //re = new RegExp('INPUT1', 'gi');
        //sRes = sRes.replace(re, 'INPUT');
        //// 將select 替換回來 (為了防止Loading HTML產生BUG)
        //re = new RegExp('select1', 'gi');
        //sRes = sRes.replace(re, 'select');

        //console.log("SetTmptVar--sRes: " + sRes)
        re = null;
        return sRes;

        //return aTmpt.replace('#_' + aVar + '#', aVal);
    }
    catch (e) {
        console.log("Err:" + e.message + ",aVar:" + aVar + ",aVal:" + aVal + ",aTmpt:" + aTmpt); //e 把例外物件傳給錯誤處理器
    };

}; // func
function ParseTmptItems(aSrc, aLeftQuote, aRightQuote) {
    var sRes = ""; // 本層呼叫結果
    var sRes_Items = ""; // 本層內針對多Item之部分 呼叫計算結果 
    var sStr_Inter = ""; // 取得Item之間之中間詞
    var sCallRtn = ""; // 下層呼叫結果
    var bWithItem = false; // 是否有多個Item時(除了常文字之外，如果有就要依照是否有Item內容來決定本層內容是否保留，各個Item都是空則本層忽略) 
    var bGotItem = false; // 多個Item時 是否有非空的內容 (全空時整個資料忽略)
    var bGotItemPrev = false; //前一個Item 有沒有內容，計算Items之中間字是否要加入 
    var iPos_L = -1; // 左邊位置搜尋紀錄
    var iPos_R = -1; // 右邊位置搜尋紀錄
    var bIdDelete = false; // 是否略過本層資料         
    var iRunTimes = 0;
    iPos_L = aSrc.str.indexOf(aLeftQuote);
    iPos_R = aSrc.str.indexOf(aRightQuote);
    // 還有下層Item (有左邊界 且早於右邊界)
    while ((iPos_L >= 0) && (iPos_R > iPos_L) && (iRunTimes <= 100)) {
        iRunTimes++;
        // 讀取第一個Item之前都算前置字串，全數加入整層字串；否則加入中介詞計算，做為"多Item"計算之基礎
        if (bWithItem) {
            sStr_Inter = aSrc.str.substring(0, iPos_L);
        } else {
            sRes += aSrc.str.substring(0, iPos_L);
        };

        aSrc.str = aSrc.str.substring(iPos_L + aLeftQuote.length);
        //console.log("aSrc.str(B):" + aSrc.str);
        sCallRtn = ParseTmptItems(aSrc, aLeftQuote, aRightQuote);
        //console.log("sCallRtn:" + sCallRtn);
        //console.log("aSrc.str(E):" + aSrc.str);
        // 計算要合併的字串
        bWithItem = true;
        if (sCallRtn != "") {
            bGotItem = true;
            // 累加本層結果 
            // 計算中介詞是否加入
            if (sRes_Items != "") sRes_Items += sStr_Inter;
            sRes_Items += sCallRtn;
        };
        // 持續計算直到沒有Item存在
        iPos_L = aSrc.str.indexOf(aLeftQuote);
        iPos_R = aSrc.str.indexOf(aRightQuote);
    }
    // 將多Item部分加入整層結果
    sRes += sRes_Items;

    // 計算本層Item剩下結果 
    //iPos_R = aSrc.str.indexOf(aRightQuote);
    if (iPos_R >= 0) {
        sRes += aSrc.str.substring(0, iPos_R);
        aSrc.str = aSrc.str.substring(iPos_R + aRightQuote.length);
    } else {
        sRes += aSrc.str;
        aSrc.str = "";
    }

    // 計算多Item時 是否保留 (每個Item皆空 則不保留)
    if ((bWithItem) && (!bGotItem)) {
        bIdDelete = true;
    }

    //var sContent = "abc| def| ghi*1*";
    // 計算是否有 "刪除FLAG" -- *0*
    var cSign = sRes.charAt(sRes.length - 1);
    //alert(cSign);
    if (cSign == "*") {
        // 找出另一個"*"位置
        var iPos = sRes.lastIndexOf("*", sRes.length - 2);
        //alert("iPos:" + iPos);
        //alert("sContent.length:" + sRes.length);
        if (iPos >= 0) {
            var sFlag = sRes.substring(iPos + 1, sRes.length - 1);
            sRes = sRes.substring(0, iPos);
            
            if (sFlag.indexOf(">") >= 0) {  // 處理條件需求-- ">"判斷    EX: *5>#_Cnt#*
                var arCondEq = sFlag.split(">");
                if (arCondEq[0] <= arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            }
            else if (sFlag.indexOf("<") >= 0) {  // 處理條件需求-- "<"判斷    EX: *5<#_Cnt#*
                var arCondEq = sFlag.split("<");
                if (arCondEq[0] >= arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            }
            else if (sFlag.indexOf(">=") >= 0) {  // 處理條件需求-- ">="判斷    EX: *5>=#_Cnt#*
                var arCondEq = sFlag.split(">=");
                if (arCondEq[0] < arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            }
            else if (sFlag.indexOf("<=") >= 0) {  // 處理條件需求-- "<="判斷    EX: *5<=#_Cnt#*
                var arCondEq = sFlag.split("<=");
                if (arCondEq[0] > arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            }
            else if (sFlag.indexOf("!=") >= 0) {  // 處理條件需求-- 不等式判斷    EX: *5!=#_Cnt#*
                var arCondEq = sFlag.split("!=");
                if (arCondEq[0] == arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            } 
            else if (sFlag.indexOf("<>") >= 0) {  // 處理條件需求-- 不等式判斷(另一種表示法)  EX: *5<>#_Cnt#*
                var arCondEq = sFlag.split("<>");
                if (arCondEq[0] == arCondEq[1]) {
                    bIdDelete = true;
                    sRes = "";
                };
            } 
            else if (sFlag.indexOf("=") >= 0) {  // 處理條件需求-- 等式判斷    EX: *5=#_Cnt#*
                var arCondEq = sFlag.split("=");
                if(arCondEq[0] != arCondEq[1]){
                    bIdDelete = true;
                    sRes = "";
                };
            }
            else // 處理條件需求-- 基本非0判斷    EX: *#_Cnt#*  (預設,不用加符號)
                if ((sFlag == "0") || (sFlag == "False") || (sFlag == "")) {
                bIdDelete = true;
                sRes = "";
            }
        }
        //alert(sContent.substring(iPos+1, sContent.length - 1));
    };
    if (bIdDelete == true) {
        return "";
    } else {
        return sRes; //TrimAllSpace(sRes); //jQuery.trim
    }

} // func
// 畫面鎖定與解鎖
// 解鎖狀態
function unblockUI() {
    $(function () {
        $.unblockUI();
    });
}

// 鎖定狀態(sinlan:修改z-index確保會在最上層)
function blockUI(aMsg) {
    aMsg = checkDefVal(aMsg, "'處理中,請稍候...'");
    $(function () {
        $.blockUI({ 
            message: '<table><tr><td valign="middle" style="height:50px" class="main"><img src="images/ajax-loader.gif" /> ' + aMsg + ' </td></tr></table>',
            css: { 
                'z-index': 99999,  // 確保訊息出現在最高層
                'position': 'fixed'
            },
            overlayCSS: { 'z-index': 99998 } // 確保遮罩也在最高層
        });
    });
}
//#endregion 朱哥Pub

//#region Ragic參數設定
const RagicSERVER = "ap10";
const RagicNAME = "kitravelIT";
const RagicKEY = "YVIvdEVDdjlWN0RQUy9SNVFsbHRjSnBjanNpQThQb3Q1ZlBvSERNMytXRXB6KzkzSXZUMm04dHBlNGRYbDQ2Lw==";
const RagicAPI = "https://"+RagicSERVER+".ragic.com/"+RagicNAME+"/RagicUrl/recordID?v=3&APIKey="+RagicKEY+"&api&naming=EID"

//RagicAPI URL呼叫模組
function buildRagicUrl(path, recordID = "", extraParams = "") {
    let baseURL = `https://${RagicSERVER}.ragic.com/${RagicNAME}/${path}`;
    if (recordID) baseURL += `/${recordID}`;
    baseURL += `?v=3&APIKey=${RagicKEY}&api&naming=EID`;
    if (extraParams) baseURL += `&${extraParams}`;
    return baseURL;
}

//Ragic頁面
const RagicUrl = {}
RagicUrl.BoatListUrl = "ragicinventory/20008"; //修改船班庫存
RagicUrl.OrdreListUrl = "forms5/28"; //訂單管理
RagicUrl.PAXListUrl = "forms5/29"; //乘客資料
//#endregion Ragic參數設定

//#region
//backtotop
function backtotop() {
    window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}
//GET船班資料列表
function GetBoatInfo(field, value, callback) {
    const url = buildRagicUrl(RagicUrl.BoatListUrl, "", `where=${field},eq,${value}`);
    // console.log("url:"+JSON.stringify(url));
    //呼叫RagicAPI
    $.ajax({
        async: true,
        type: 'GET',
        url: url,
        dataType: "json",
        beforeSend: function () {
            //blockUI();//$('#loadingIMG').show();
        },
        complete: function () {
            //unblockUI();//$('#loadingIMG').hide();
        },
        success: function (JData) {
            //console.log("GetBoatInfo:"+JSON.stringify(JData)); 
            try {
                const boatslist = Object.entries(JData).map(([recordID, item], index) => ({
                    Seq: index + 1,
                    RecordID: recordID,
                    BoatNo: item[3000606], //航班
                    BoatName: item[1001321], //船名
                    BoatRouteSite: item[1001904], //航段名稱
                    BoatSailingDate: item[1001227], //開船日期
                    BoatSailingTime: item[1001228], //開船時間
                    SoldQty: item[1001899], //已售人數
                    AvailQty: item[1001901] //剩餘人數
                }));
                //console.log("boatslist:"+JSON.stringify(boatslist)); 
                window.RagicBoatInfoList = boatslist
                if (callback) callback();
            }
            catch (e) {
                console.log("Err:" + e.message);
            }; // try
        } // success
    }) // ajax
}; // GetBoatInfo

//GET訂單資料列表
function GetOrderInfo(BoatNo, callback){
    const url = buildRagicUrl(RagicUrl.OrdreListUrl, "", `where=1001839,eq,${BoatNo}`); //航班1
    //console.log("url:"+JSON.stringify(url));
    //呼叫RagicAPI
    $.ajax({
        async: true,
        type: 'GET',
        url: url,
        dataType: "json",
        beforeSend: function () {
            //blockUI();//$('#loadingIMG').show();
        },
        complete: function () {
            //unblockUI();//$('#loadingIMG').hide();
        },
        success: function (JData) {
            //console.log("GetOrderInfo:"+JSON.stringify(JData)); 
            try {
                const orderslist = Object.entries(JData).map(([recordID, item], index) => ({
                    RecordID: recordID,
                    OrderNo: item[3000811], //訂單編號
                    OrderAgent: item[3000812], //通路來源
                    OrderName: item[3000817], //客戶名稱
                    TicketStatus: item[1001271] == "YES" ? 1 : 0, //已報到出票YES/NO
                    OrderPayMethod: item[1000242], //收訂方式
                    OrderOtherInfo: item[1001835], //票券類型
                    PrintsReps: '0', //(列印次數)
                    OrderTot: item[3000835], //總計
                    OrderPayTot: (Number(item[1000235]) + Number(item[1001237])), //已收訂金+實收金額(尾款)
                    OrderPayBal: item[1000239],  //待收餘額
                    TicketReps: item[1001263], //乘客人數總計(位)

                }));
                //console.log("orderslist:"+JSON.stringify(orderslist)); 
            window.RagicOrderInfoList = orderslist
            if (callback) callback();
            }
            catch (e) {
                console.log("Err:" + e.message);
            }; // try
        } // success
    }) // ajax
} // GetOrderInfo

//GET票券資料列表
function GetTicketInfo(OrderNo, callback){
    const url = buildRagicUrl(RagicUrl.PAXListUrl, "", `where=3000841,eq,${OrderNo}`); //訂單編號
    //console.log("url:"+JSON.stringify(url));
    //呼叫RagicAPI
    $.ajax({
        async: true,
        type: 'GET',
        url: url,
        dataType: "json",
        beforeSend: function () {
            //blockUI();//$('#loadingIMG').show();
        },
        complete: function () {
            //unblockUI();//$('#loadingIMG').hide();
        },
        success: function (JData) {
            //console.log("GetTicketInfo:"+JSON.stringify(JData)); 
            try {
                //因為有子表格，所以先抓子表票券資料
                let Ticketlist = Object.entries(JData).map(([recordID, item], index) => {
                    const ticketItems = Object.values(item["_subtable_1001936"] || {}).map(sub => ({
                        TicketType: sub["1001932"], //票種
                        BoatName: sub["1001942"], //船名
                        BoatSailingDateTime: sub["1001938"], //開船日期時間
                        BoatRouteSite: sub["1001939"], //航段名稱
                        PAXTicketNo: sub["1001929"] //票券編號
                    }));
                    //再回到大表
                    return {
                        RecordID: recordID,
                        CompName: item[1002082], //(出票資訊)船公司
                        BoatRouteSite: item[1002081], //(出票資訊)航程
                        DepartureDate: item[1002079], //(出票資訊)去程時間
                        ReturnDate: item[1002080], //(出票資訊)回程時間
                        PAXName: item[1001821], //乘客姓名
                        PAXIDcard: item[1001822], //乘客身分證字號(護照號碼)
                        PAXTicketNo: item[1001862], //乘客資料編號
                        TicketItems: CombineTmptData(ticketItems, window.TPITmpt) //票券資料先Combine成HTML格式
                    };
                });
                //console.log("Ticketlist:"+JSON.stringify(Ticketlist)); 
                window.RagicTicketInfoList = Ticketlist
                if (callback) callback();
            }
            catch (e) {
                console.log("Err:" + e.message);
            }; // try
        } // success
    }) // ajax
}// GetTicketInfo

//#endregion