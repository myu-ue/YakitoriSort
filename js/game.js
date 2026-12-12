/* ----------------------------------
/* 焼き鳥を３本揃えるゲーム */
/* ---------------------------------- */

// 残された課題
/**
 * 最初からコンロに同じ串が3本揃っていた場合の処理
 * 控えの皿も3本揃っていた場合
 * 制限時間
 * ひとまずの難易度設定としての串の種類数
 * スマホ画面設定
 */

// 図形を描画するための<canvas>要素を取得
const canvas = document.getElementById('gameCanvas');
// getContext()で2Dグラフィックを描画するためのメソッドやプロパティをもつオブジェクトを取得
const ctx = canvas.getContext('2d');


// コンロ画像
const konroImg = new Image()
konroImg.src = 'img/グリル.png';

// コンロオブジェクト
const konroMtrx = {
    cols: 5,    // 横の数
    rows: 4,    // 縦の数
    width: 110,
    height: 80,
    x: 50,   // コンロの最左x座標
    y: 50,   // コンロの最上y座標
    spaceX: 20,    // 隣との間隔
    spaceY: 20,     // 上下の間隔

    konroList: [],  // 各コンロ

    // コンロリスト初期化
    makeList: function (){
        for(let i = 0; i < konroMtrx.cols; i++){
            this.konroList[i] = [];
            for(let j = 0; j < this.rows; j++){
                this.konroList[i][j] = { 
                    x: this.x + this.width * i  + this.spaceX * i, 
                    y: this.y + this.height * j + this.spaceY * j,
                    width: this.width,
                    height: this.height,
                };

            }
        }
    },

    // コンロオブジェクトを取得する
    getKonro: function (col, row) {
        //console.log(this.konroList[col]?.[row]);
        return this.konroList[col]?.[row];
    },

    // コンロの上かどうか判定する
    checkOverKonro: function (x, y){
        
    },

    // コンロ描画
    draw: function(){

        for(let i = 0; i < this.cols; i++){
            for(let j = 0; j < this.rows; j++){
                let konro = this.getKonro(i, j);
                ctx.drawImage(konroImg, konro.x,konro.y,konro.width,konro.height);
            }
        }
    },


};



// 焼き鳥画像の読み込み
const itemSources = [
    { type: 'negima', src: 'img/ねぎま.png'},
    { type: 'tukune', src: 'img/つくね.png'},
    { type: 'momo', src: 'img/もも.png'},
    { type: 'kawa', src: 'img/皮.png'},
    { type: 'nankotsu', src: 'img/なんこつ.png'},
    { type: 'sunagimo', src: 'img/砂肝.png'},
    { type: 'bonjiri', src: 'img/ぼんじり.png'},
    { type: 'reba', src: 'img/レバー.png'},
    { type: 'tako', src: 'img/タコ.png'},
    { type: 'shishi', src: 'img/シシカバブ.png'},
    { type: 'ika', src: 'img/イカ.png'},
];

// 焼き鳥画像の読み込み
const itemImages = [];

itemSources.forEach((src) => {
  const img = new Image();
  img.src = src.src;
  itemImages.push({img: img, type: src.type});
});

function checkHit(x, y, obj) 
{
    // 矩形と点の当たり判定
    // console.log({x,y,obj});
    return( x >= obj.x && x <= (obj.x + obj.width ) && y >= obj.y && y <= (obj.y + obj.height));
}

// 焼き鳥リスト
const yakitoriList = {
    width: 31,
    height: 70,
    marginX: 8, // コンロとの間隔
    marginY: 4, // コンロとの間隔
    space: 0, // 隣の串との間隔

    tKushi: null,   // ドラッグされている串
    offsetX: 0,     // クリック位置を串の座標とのオフセット
    offsetY: 0,

    // images: [], // イメージオブジェクト
    data: [], // 全焼き鳥の位置情報と種類を格納する
    // data.push({col:i, row:j, pos:k, type:typ,});
    emptyData: [],  // 空の焼き鳥スペース

    // 串１本の描画
    drawKushi: function(kushi){

        if( kushi.isDisappearing ){
            if( kushi.effectDelay > 0 ){
                ctx.drawImage(itemImages[kushi.type].img, kushi.x, kushi.y, kushi.width, kushi.height);
                kushi.effectDelay--;
                return;
            }

            const alpha = 1 - kushi.effectFrame / 20;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.drawImage(itemImages[kushi.type].img, kushi.x, kushi.y, kushi.width, kushi.height);
            ctx.restore();

            // キラキラ演出（例）
            ctx.beginPath();
            ctx.arc(kushi.x + 20, kushi.y + 20, 10 + kushi.effectFrame, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
            ctx.stroke();

            kushi.effectFrame++;
            if (kushi.effectFrame > 20) {
                // console.log("もう消える"  + kushi.effectFrame);
                kushi.isDisappearing = false;
                kushi.toBeDeleted = true;
            }
        } else{
            ctx.drawImage(itemImages[kushi.type].img, kushi.x, kushi.y, kushi.width, kushi.height);
        }

    },


    // 焼き鳥リスト描画
    draw: function() {
        this.data.forEach(kushi => {
           // console.log("串タイプ：" + kushi.type);
            if( kushi.pos < 3){
                this.drawKushi(kushi);
                // ctx.fillStyle = 'yellow';
                // ctx.strokeStyle = "red";     // 線の色
                // ctx.lineWidth = 1;            // 線の太さ
                // ctx.strokeRect(kushi.x, kushi.y, kushi.width, kushi.height);
                // ctx.drawImage( itemImages[kushi.type].img, kushi.x, kushi.y, kushi.width, kushi.height);
            }
        })

        // ドラッグされている串があればもう一回上から描く
        if(this.tKushi){
            // console.log(itemImages[this.tKushi.type].type);
            ctx.drawImage( itemImages[this.tKushi.type].img, this.tKushi.x, this.tKushi.y, this.tKushi.width, this.tKushi.height);
        }
    },

    // クリックされた場所が串の上ならば、その串を設定する
    clickdKushi: function(x, y) {
        this.tKushi = this.data.find(kushi => kushi.pos < 3 && checkHit(x, y, kushi));
        if( this.tKushi ){
            this.offsetX = this.tKushi.x - x;
            this.offsetY = this.tKushi.y - y;
        }
        return this.tKushi;
    },

    // 指定された場所が空きリスト上かどうかチェックする
    checkEmptyList: function(x, y){
        return( this.emptyData.find(kushi => kushi.pos < 3 && checkHit(x, y, kushi)));
    },

    dragKushi: function(x,y) {
        if( this.tKushi ){
            this.tKushi.x = x + this.offsetX;
            this.tKushi.y = y + this.offsetY;
        }
    },

    // お皿の場所に戻す
    resetKushi: function() {
        if( this.tKushi ){
            let konro = konroMtrx.getKonro(this.tKushi.col,this.tKushi.row);
            this.tKushi.x = konro.x + this.marginX + (this.tKushi.width + this.space) * this.tKushi.pos;
            this.tKushi.y = konro.y + this.marginY;
        }
    },

    // クリックが離された時の処理
    releaseKushi: function(){
        this.tKushi = null;
    },

    // 串移動
    moveKushi: function(x, y){
        // 移動先が開いていたら移動する

        let newPos = this.checkEmptyList(x,y);
        if(newPos){

            console.log("移動します" + this.tKushi.type);

            // 移動先を追加
            newPos.type = this.tKushi.type;
            this.data.push(newPos);
            console.log({newPos});

            // タイプを空にする
            this.tKushi.type = 10;  // 仮でイカ焼き
            // コンロの上に戻して
            this.resetKushi();
            // 空リストに追加
            this.emptyData.push(this.tKushi);

            //元の場所のものを削除
            //削除処理を追加
            let index = this.data.findIndex(kushi => kushi === this.tKushi);
            if (index !== -1) {
                //console.log("リストから削除");
                this.data.splice(index, 1);
            }
            // 削除処理を追加
            index = this.emptyData.findIndex(kushi => kushi === newPos);
            if (index !== -1) {
                //console.log("空リストから削除");
                this.emptyData.splice(index, 1);
            }
            // 新しい場所の串をtKuhsiにセットする
            this.tKushi = newPos;
        }
        return newPos;
    },

    checkYakitoriSet: function(col, row) {
        // 同じ串が3本揃ったか確認する
        console.log("("+col+","+row+")"  );
        const kushis = this.data.filter(kushi => kushi.pos < 3 && kushi.col == col && kushi.row == row);
        if(kushis.length < 3){
            // ３個揃ってなかったらfalse
            return false;
        }
        let type = kushis[0].type;
        for( let i = 1; i < kushis.length; i++ ){
            if( type != kushis[i].type){
                return false;
            } else {
                type = kushis[i].type
            }
        }
        return true;

    },

    // 揃ったコンロの串を削除する処理(今未使用)
    deleteMatchedKushi: function(col, row)
    {
        // 目印のものを消す
        // this.data = this.data.filter(k => !k.toBeDeleted);

        // 指定コンロ上の串を取得
        console.log("削除("+col+","+row+")"  );
        const kushis = this.data.filter(kushi => kushi.pos < 3 && kushi.col == col && kushi.row == row);
        if( kushis.length != 3 ){
            return; // ３つ以外はエラー
        }

        // 空きリストに追加する
        kushis.forEach((kushi) => {
            kushi.type = 10;    // 仮にイカ焼きにしておく
            kushi.toBeDeleted = false;
            this.emptyData.push(kushi);
        });

        // 串データから削除する
        this.data = this.data.filter(kushi => !(kushi.pos < 3 && kushi.col == col && kushi.row == row));

    },
    // 揃ったコンロの串を削除する処理
    deleteMarkedKushi: function()
    {

        // 目印のものを探す
        const kushis = this.data.filter(k => k.toBeDeleted);
        if( kushis.length != 3 ){
            return; // ３つ以外はエラー
        }

        console.log("印された串を削除" + kushis.length +"本"  );

        // 目印のものを消す
        this.data = this.data.filter(k => !k.toBeDeleted);

        // 次の串を出す        
        if( !this.setNewKushis(kushis[0].col,kushis[0].row)){
            // 次の串がなかったら
            // 空きリストに追加する.次の串があるときは追加しなくても
            kushis.forEach((kushi) => {
                kushi.type = 10;    // 仮にイカ焼きにしておく
                kushi.toBeDeleted = false;
                this.emptyData.push(kushi);
            });
        }




    },

    // 指定されたコンロが空かどうか調べる
    isKonroEmpty: function(col,row){
        const kushis = this.data.filter(kushi => kushi.pos < 3 && kushi.col == col && kushi.row == row);
        console.log(`串(${col},${row})残り${kushis.length}`);
        if( kushis.length == 0 ){
            return true;
        } else {
            return false;
        }

    },

    // 控えの串を出す処理
    setNewKushis: function(col, row){
        // 控えの串の有無を検索する
        const kushis = this.data.filter(kushi => (kushi.pos >= 3 && kushi.col == col && kushi.row == row));
        
        console.log("フィルタ結果" + kushis.length + "本(" + col + "," + row + ")");
        if(kushis.length > 0){
            // 1つ前のコンロに移動
            console.log("控え串あり");
            kushis.forEach(kushi =>{kushi.pos -=3 });
            // コンロ上の空きを削除して
            this.emptyData = this.emptyData.filter(k => !(k.pos < 3 && k.col == col && k.row == row))
            // 控えの空きがあれば前にシフト
            const emptyKushis = this.emptyData.filter(kushi => (kushi.pos >= 3 && kushi.col == col && kushi.row == row));
            if(emptyKushis.length > 0){
                console.log(`${emptyKushis.length}空き`);
                emptyKushis.forEach(kushi =>{kushi.pos -=3 });
            }
            return true;
        } else {
            console.log("控え串なし");
            return false

        }

        // 座標設定


    },

    // 空きデータから指定されたコンロのデータを消す
    deletefromEmptyData: function (col, row) {

        // 指定のコンロ上の空き
        const kushis = this.emptyData.filter(k => (k.pos < 3 && k.col == col && k.row == row));
        console.log(`空きリストの長さ１${this.emptyData.length}`);
        if( kushis.length > 0 ){
            console.log(`もとあったコンロの空きリストを消すc${col}r${row}${kushis.length}本`);
            kushis.forEach(k => {k.pos -=3 });
            this.emptyData = this.emptyData.filter(k => !(k.pos >= 3 && k.col == col && k.row == row));                       
        }
        console.log(`空きリストの長さ２${this.emptyData.length}`);

    },

    // 消え演出開始処理
    triggerKushisEffect: function (col, row) {
        // 同じコンロの串を3本ともしないといけない
        const kushis = this.data.filter(kushi => (kushi.pos < 3 && kushi.col == col && kushi.row == row));
        if(kushis.length > 0){
            kushis.forEach(kushi =>{
                kushi.isDisappearing = true;
                kushi.effectFrame = 0;
                kushi.effectDelay = 30;
            });
        }
        
    },

    // ゲームクリアを判定
    checkClear: function (){
        // 残っている串を見る
        if( this.data.length == 0){
            return true;
        }
        return false

    }



}

// 焼き鳥リスト作成
function makeYakitori()
{
    // 難易度が高い方が串の種類が増える(未実装)
    // まずは5(11)種類
    // 皿は 5×4  20皿
    // 串は最大60本
    // 一種類3の倍数本

    // 90本準備する
    // 30組できるのでそれぞれ6組
    // ４組で132本

    // 串を90(132)本用意する
    let tmpList = [];
    let typ = 0;
    while( tmpList.length < 132 ){
        for( let i = 0; i < 3; i++){
            tmpList.push({type:typ});
        }
        if( typ == 10){
            typ = 0;
        }else{
            typ++;
        }
    }
    while( tmpList.length < 180 ){
            tmpList.push({type:11});    // 空きで後ろを埋める
    }

    // 各コンロに配置する
    for(let i = 0; i < konroMtrx.cols; i++){
        for(let j = 0; j < konroMtrx.rows; j++){
            // 1皿の串の種類をためる
            let typ3 = []; // 一皿分の串をためる
            // ランダムな数字を
            // 最大6(9)個焼き鳥を乗せる(0-2：1枚目、3-5：2枚目の皿、6-8：3枚目)
            for( let k = 0; k < 9; k++){
                let rnd = Math.floor(Math.random() * (tmpList.length));
                let typ = tmpList[rnd].type;
                typ3.push(typ);
                // console.log(`${typ}`);
                if( typ3.length === 3){
                    // ３つとも同じならば選び直し
                    while(typ3[0]== typ3[1] && typ3[0] === typ3[2]){
                        console.log("えらびなおし"); 
                        rnd = Math.floor(Math.random() * (tmpList.length));
                        typ = tmpList[rnd].type;
                        typ3[2] = typ;
                    }
                    // console.log(`${typ3[0]}:${typ3[1]}:${typ3[2]}`); 
                    typ3.length = 0;
                }
                // 焼き鳥があれば設定する
                let konro = konroMtrx.getKonro(i,j);
                if( typ < 11){
                    yakitoriList.data.push({
                        x: (konro.x + yakitoriList.marginX + (yakitoriList.width + yakitoriList.space) * (k % 3)),
                        y: (konro.y + yakitoriList.marginY),
                        width: yakitoriList.width,
                        height: yakitoriList.height,  
                        col: i,
                        row: j, 
                        pos: k, 
                        type: typ,
                        matched: false,
                        isDisappearing: false,
                        effectFrame: 0,
                        effectDelay: 0,
                    });
                } else {
                    // 空きリストに追加する
                    yakitoriList.emptyData.push({
                        x: (konro.x + yakitoriList.marginX + (yakitoriList.width + yakitoriList.space) * (k % 3)),
                        y: (konro.y + yakitoriList.marginY),
                        width: yakitoriList.width,
                        height: yakitoriList.height,  
                        col:i,
                        row:j, 
                        pos:k, 
                        type:typ,
                        matched: false,
                        isDisappearing: false,
                        effectFrame: 0,
                        effectDelay: 0,
                    });
                }
                // あってもなくても削除
                tmpList.splice(rnd, 1);
            }

        }
    }

}




 

// function writeSelectedKushi(){
//     //console.log({tKushi}):
//     if(!tKushi)return;
//     //console.log("tKushi.type");

//     ctx.fillStyle = 'black';
//     ctx.font = '20px Arial';
//     ctx.textAlign = 'left';
//     ctx.fillText('Type: ' + itemImages[tKushi.type].type, 5, 20);
// }

function init()
{
    // コンロ初期化
    konroMtrx.makeList();

    // 焼き鳥初期化
    makeYakitori();


}

function update()
{
    // 消去演出の終わった串を消す
    yakitoriList.deleteMarkedKushi();

}

function draw()
{
    ctx.clearRect(0, 0, canvas.width, canvas.height); // 画面をクリア

    // コンロ描画
    konroMtrx.draw();

    // 焼き鳥描画
    yakitoriList.draw();

    // ゲームクリアを判定
    if (yakitoriList.checkClear()){
        // 表示
        ctx.save();
        ctx.fillStyle = 'blue';
        ctx.font = '120px Arial';
        ctx.textAlign = 'center';
        ctx.shadowColor = "gray";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillText('GAME CLEAR', canvas.width / 2, canvas.height / 2);
        ctx.restore();

    }

}

let mouseX; // マウスのx座標
let mouseY; // マウスのy座標
let state = false;  // マウスのクリック状況
let tKushi; // クリックされた串

function mouseDown(e)
{
    // 焼き鳥の上の場合だけ処理する
    yakitoriList.clickdKushi(e.offsetX, e.offsetY);

    // console.log({tKushi});

    // クリックした座標位置を取得
    // mouseX = e.offsetX;
    // mouseY = e.offsetY;
}
function mouseUp(e)
{

    // 移動する前の串の位置(コンロ)を保存する
    const kushi = yakitoriList.tKushi;
    if (!kushi) return;

    const col = kushi.col;
    const row = kushi.row;
    // 串が移動するかどうか確認
    if(yakitoriList.moveKushi(e.offsetX, e.offsetY)){
        // 串移動した場合
        // 移動元のコンロが空になったら次の串セットを出す
        if(yakitoriList.isKonroEmpty(col,row)){
            console.log("控えの串セット");
            yakitoriList.setNewKushis(col,row);
        }

        // 移動先が3本揃ったら、串を消して次の串を出す
        if(yakitoriList.checkYakitoriSet(yakitoriList.tKushi.col, yakitoriList.tKushi.row)){

            // ctx.strokeStyle = "gold";
            // ctx.lineWidth = 4;
            // ctx.strokeRect(yakitoriList.tKushi.x, yakitoriList.tKushi.y, yakitoriList.tKushi.width, yakitoriList.tKushi.height);
            console.log("揃った！");

            // 串が消える演出を開始する
            yakitoriList.triggerKushisEffect(yakitoriList.tKushi.col, yakitoriList.tKushi.row);


            // 揃った串を削除
            //yakitoriList.deleteMatchedKushi(yakitoriList.tKushi.col,yakitoriList.tKushi.row);
            // 次の串を出す
            //yakitoriList.setNewKushis(yakitoriList.tKushi.col,yakitoriList.tKushi.row);

        } else {
            console.log("揃ってない！");
        }
    }
    yakitoriList.resetKushi();
    yakitoriList.releaseKushi();

}


function mouseMove(e)
{
    // クリックされているときだけ処理する
    //if(!state) return;
    
    // mouseX = e.offsetX;
    // mouseY = e.offsetY;

    yakitoriList.dragKushi(e.offsetX,e.offsetY);

}

// canvas.addEventListener('mousemove', mouseMove);
// canvas.addEventListener('mousedown', mouseDown);
// canvas.addEventListener('mouseup', mouseUp);
canvas.addEventListener('pointermove', mouseMove);
canvas.addEventListener('pointerdown', mouseDown);
canvas.addEventListener('pointerup', mouseUp);


// ゲームループ
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);    // ブラウザにとって最適なタイミングで関数を処理する
}

// メイン処理
init();
loop();