let capture;
let faceMesh;
let handPose;
let faces = [];
let hands = [];
let earringImgs = [];
let currentEarringIndex = 0; // 預設顯示第一款

// 預載耳環圖片
function preload() {
  // 依序載入 5 款耳環
  earringImgs = [
    loadImage('pic/acc1_ring.png'),
    loadImage('pic/acc2_pearl.png'),
    loadImage('pic/acc3_tassel.png'),
    loadImage('pic/acc4_jade.png'),
    loadImage('pic/acc5_phoenix.png')
  ];
}

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 擷取攝影機影像
  capture = createCapture(VIDEO);
  
  // 隱藏預設出現在畫布下方的 HTML5 影片元件
  capture.hide();

  // 初始化 FaceMesh
  faceMesh = ml5.faceMesh(capture, { maxFaces: 1, refineLandmarks: false, flipHorizontal: false }, modelLoaded);
  
  // 初始化 HandPose
  handPose = ml5.handPose(capture, { maxHands: 1, flipHorizontal: false }, modelLoaded);

  // 開始持續偵測
  faceMesh.detectStart(capture, gotFaces);
  handPose.detectStart(capture, gotHands);
}

function modelLoaded() {
  console.log("FaceMesh Model Loaded!");
}

function gotFaces(results) {
  // 儲存偵測結果
  faces = results;
}

function gotHands(results) {
  // 儲存手勢偵測結果
  hands = results;
}

function gotHands(results) {
  // 儲存手勢偵測結果
  hands = results;
}

function draw() {
  // 設定背景顏色為 e7c6ff
  background('#e7c6ff');
  
  // 計算顯示影像的寬高 (全螢幕的 50%)
  let displayW = width * 0.5;
  let displayH = height * 0.5;
  
  // 計算置中的起始座標
  let x = (width - displayW) / 2;
  let y = (height - displayH) / 2;
  
  // 使用 push() 與 pop() 確保轉換效果只套用到影像上
  push();
  
  /* 
     處理影像左右顛倒（鏡像）：
     1. 先將原點移動到影像顯示區域的右側 (x + displayW)
     2. 使用 scale(-1, 1) 在水平方向進行翻轉
  */
  translate(x + displayW, y);
  scale(-1, 1);
  
  // 繪製影像，因為座標已經 translate 過，這裡從 (0, 0) 開始畫即可
  imageMode(CORNER); // 確保主畫面用左上角對齊
  image(capture, 0, 0, displayW, displayH);

  // 檢查攝影機是否已就緒 (避免除以零或寬高為 0 的情況)
  if (capture.width === 0 || capture.height === 0) {
    pop();
    return;
  }

  // 手勢辨識計數邏輯
  if (hands.length > 0) {
    let hand = hands[0];
    let count = 0;
    
    // 判斷手指（食指、中指、無名指、小指）是否伸直
    // 邏輯：比較指尖與第二關節的垂直高度
    let fingerTips = [8, 12, 16, 20];
    let fingerPips = [6, 10, 14, 18];
    for (let i = 0; i < 4; i++) {
      if (hand.keypoints[fingerTips[i]].y < hand.keypoints[fingerPips[i]].y) count++;
    }

    // 大拇指判斷（比較尖端與關節 2）
    if (hand.keypoints[4].y < hand.keypoints[2].y) count++;

    // 如果偵測到 1-5 根手指，更新目前要顯示的耳環
    if (count >= 1 && count <= 5) {
      currentEarringIndex = count - 1;
    }
  }

  // 繪製耳垂標記
  if (faces.length > 0 && earringImgs[currentEarringIndex]) {
    let face = faces[0];
    
    // MediaPipe FaceMesh 索引: 132 與 361 接近左右耳垂位置
    let rightEarlobe = face.keypoints[132];
    let leftEarlobe = face.keypoints[361];

    let scaleX = displayW / capture.width;
    let scaleY = displayH / capture.height;

    imageMode(CENTER); // 設定圖片從中心點繪製，方便對準耳垂
    
    // 增加一個簡單的尺寸縮放，讓耳環大小跟隨臉部距離稍微變動
    // 使用臉部兩個特徵點的距離來概估臉的大小
    let faceSize = dist(face.keypoints[1].x, face.keypoints[1].y, face.keypoints[10].x, face.keypoints[10].y) * scaleX;
    let earringSize = faceSize * 0.5; // 調整這個係數來改變耳環大小

    if (rightEarlobe) {
      image(earringImgs[currentEarringIndex], rightEarlobe.x * scaleX, rightEarlobe.y * scaleY, earringSize, earringSize);
    }
    if (leftEarlobe) {
      image(earringImgs[currentEarringIndex], leftEarlobe.x * scaleX, leftEarlobe.y * scaleY, earringSize, earringSize);
    }
  }
  
  pop();
}

// 當視窗大小改變時，自動調整畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
