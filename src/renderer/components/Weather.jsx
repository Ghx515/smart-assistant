import React, { useState, useEffect, useRef, useCallback } from 'react';

const WEATHER_CODES = {
  0: { zh: '晴', icon: '☀️' },
  1: { zh: '大部晴朗', icon: '🌤️' },
  2: { zh: '多云', icon: '⛅' },
  3: { zh: '阴', icon: '☁️' },
  45: { zh: '雾', icon: '🌫️' },
  48: { zh: '霜雾', icon: '🌫️' },
  51: { zh: '小毛毛雨', icon: '🌦️' },
  53: { zh: '中毛毛雨', icon: '🌦️' },
  55: { zh: '大毛毛雨', icon: '🌧️' },
  61: { zh: '小雨', icon: '🌧️' },
  63: { zh: '中雨', icon: '🌧️' },
  65: { zh: '大雨', icon: '🌧️' },
  71: { zh: '小雪', icon: '🌨️' },
  73: { zh: '中雪', icon: '🌨️' },
  75: { zh: '大雪', icon: '❄️' },
  77: { zh: '雪粒', icon: '🌨️' },
  80: { zh: '阵雨', icon: '🌦️' },
  81: { zh: '中阵雨', icon: '🌧️' },
  82: { zh: '大阵雨', icon: '⛈️' },
  85: { zh: '阵雪', icon: '🌨️' },
  86: { zh: '大阵雪', icon: '❄️' },
  95: { zh: '雷暴', icon: '⛈️' },
  96: { zh: '雷暴+冰雹', icon: '⛈️' },
  99: { zh: '雷暴+大冰雹', icon: '⛈️' },
};

const RAIN_CODES = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99];

// 城市坐标
const CITY_COORDS = {
  '北京': { lat: 39.9042, lon: 116.4074 },
  '上海': { lat: 31.2304, lon: 121.4737 },
  '广州': { lat: 23.1291, lon: 113.2644 },
  '深圳': { lat: 22.5431, lon: 114.0579 },
  '杭州': { lat: 30.2741, lon: 120.1551 },
  '南京': { lat: 32.0603, lon: 118.7969 },
  '成都': { lat: 30.5728, lon: 104.0668 },
  '武汉': { lat: 30.5928, lon: 114.3055 },
  '西安': { lat: 34.3416, lon: 108.9398 },
  '重庆': { lat: 29.5630, lon: 106.5516 },
  '天津': { lat: 39.1252, lon: 117.1904 },
  '苏州': { lat: 31.2989, lon: 120.5853 },
  '郑州': { lat: 34.7466, lon: 113.6253 },
  '长沙': { lat: 28.2280, lon: 112.9388 },
  '青岛': { lat: 36.0671, lon: 120.3826 },
};

// 本地区县坐标数据库（精确坐标）
const LOCAL_DISTRICTS = {
  // 成都区县
  '成都新都': { lat: 30.8181, lon: 104.1586, city: '成都' },
  '新都': { lat: 30.8181, lon: 104.1586, city: '成都' },
  '成都武侯': { lat: 30.6418, lon: 104.0313, city: '成都' },
  '武侯': { lat: 30.6418, lon: 104.0313, city: '成都' },
  '成都金牛': { lat: 30.6912, lon: 104.0327, city: '成都' },
  '金牛': { lat: 30.6912, lon: 104.0327, city: '成都' },
  '成都锦江': { lat: 30.6596, lon: 104.0839, city: '成都' },
  '锦江': { lat: 30.6596, lon: 104.0839, city: '成都' },
  '成都青羊': { lat: 30.6714, lon: 104.0567, city: '成都' },
  '青羊': { lat: 30.6714, lon: 104.0567, city: '成都' },
  '成都成华': { lat: 30.6601, lon: 104.1016, city: '成都' },
  '成华': { lat: 30.6601, lon: 104.1016, city: '成都' },
  '成都龙泉驿': { lat: 30.5716, lon: 104.2747, city: '成都' },
  '龙泉驿': { lat: 30.5716, lon: 104.2747, city: '成都' },
  '成都双流': { lat: 30.5743, lon: 103.9237, city: '成都' },
  '双流': { lat: 30.5743, lon: 103.9237, city: '成都' },
  '成都温江': { lat: 30.7002, lon: 103.8381, city: '成都' },
  '温江': { lat: 30.7002, lon: 103.8381, city: '成都' },
  '成都郫都': { lat: 30.8086, lon: 103.8874, city: '成都' },
  '郫都': { lat: 30.8086, lon: 103.8874, city: '成都' },
  '成都青白江': { lat: 30.8850, lon: 104.2411, city: '成都' },
  '青白江': { lat: 30.8850, lon: 104.2411, city: '成都' },
  '成都新津': { lat: 30.4146, lon: 103.8163, city: '成都' },
  '新津': { lat: 30.4146, lon: 103.8163, city: '成都' },
  '成都都江堰': { lat: 30.9913, lon: 103.6438, city: '成都' },
  '都江堰': { lat: 30.9913, lon: 103.6438, city: '成都' },
  '成都彭州': { lat: 30.9874, lon: 103.9427, city: '成都' },
  '彭州': { lat: 30.9874, lon: 103.9427, city: '成都' },
  '成都邛崃': { lat: 30.4108, lon: 103.4613, city: '成都' },
  '邛崃': { lat: 30.4108, lon: 103.4613, city: '成都' },
  '成都崇州': { lat: 30.6314, lon: 103.6726, city: '成都' },
  '崇州': { lat: 30.6314, lon: 103.6726, city: '成都' },
  '成都简阳': { lat: 30.3782, lon: 104.5484, city: '成都' },
  '简阳': { lat: 30.3782, lon: 104.5484, city: '成都' },
  '成都金堂': { lat: 30.8614, lon: 104.4073, city: '成都' },
  '金堂': { lat: 30.8614, lon: 104.4073, city: '成都' },
  '成都大邑': { lat: 30.5771, lon: 103.5223, city: '成都' },
  '大邑': { lat: 30.5771, lon: 103.5223, city: '成都' },
  '成都蒲江': { lat: 30.1930, lon: 103.5107, city: '成都' },
  '蒲江': { lat: 30.1930, lon: 103.5107, city: '成都' },
  '成都天府新区': { lat: 30.4236, lon: 104.0533, city: '成都' },
  '天府新区': { lat: 30.4236, lon: 104.0533, city: '成都' },
  '成都高新': { lat: 30.6181, lon: 104.0675, city: '成都' },
  '高新': { lat: 30.6181, lon: 104.0675, city: '成都' },

  // 北京区县
  '北京朝阳': { lat: 39.9215, lon: 116.4431, city: '北京' },
  '朝阳': { lat: 39.9215, lon: 116.4431, city: '北京' },
  '北京海淀': { lat: 39.9565, lon: 116.3103, city: '北京' },
  '海淀': { lat: 39.9565, lon: 116.3103, city: '北京' },
  '北京丰台': { lat: 39.8635, lon: 116.2862, city: '北京' },
  '丰台': { lat: 39.8635, lon: 116.2862, city: '北京' },
  '北京东城': { lat: 39.9127, lon: 116.4124, city: '北京' },
  '东城': { lat: 39.9127, lon: 116.4124, city: '北京' },
  '北京西城': { lat: 39.9145, lon: 116.3635, city: '北京' },
  '西城': { lat: 39.9145, lon: 116.3635, city: '北京' },
  '北京石景山': { lat: 39.9073, lon: 116.2223, city: '北京' },
  '石景山': { lat: 39.9073, lon: 116.2223, city: '北京' },
  '北京通州': { lat: 39.9074, lon: 116.6566, city: '北京' },
  '通州': { lat: 39.9074, lon: 116.6566, city: '北京' },
  '北京昌平': { lat: 40.2181, lon: 116.2355, city: '北京' },
  '昌平': { lat: 40.2181, lon: 116.2355, city: '北京' },
  '北京大兴': { lat: 39.7286, lon: 116.3416, city: '北京' },
  '大兴': { lat: 39.7286, lon: 116.3416, city: '北京' },
  '北京顺义': { lat: 40.1301, lon: 116.6545, city: '北京' },
  '顺义': { lat: 40.1301, lon: 116.6545, city: '北京' },
  '北京房山': { lat: 39.7420, lon: 115.8414, city: '北京' },
  '房山': { lat: 39.7420, lon: 115.8414, city: '北京' },
  '北京门头沟': { lat: 39.9404, lon: 115.7882, city: '北京' },
  '门头沟': { lat: 39.9404, lon: 115.7882, city: '北京' },

  // 上海区县
  '上海浦东': { lat: 31.2455, lon: 121.6581, city: '上海' },
  '浦东': { lat: 31.2455, lon: 121.6581, city: '上海' },
  '上海闵行': { lat: 31.1123, lon: 121.3756, city: '上海' },
  '闵行': { lat: 31.1123, lon: 121.3756, city: '上海' },
  '上海宝山': { lat: 31.4056, lon: 121.4892, city: '上海' },
  '宝山': { lat: 31.4056, lon: 121.4892, city: '上海' },
  '上海嘉定': { lat: 31.3818, lon: 121.2654, city: '上海' },
  '嘉定': { lat: 31.3818, lon: 121.2654, city: '上海' },
  '上海松江': { lat: 31.0335, lon: 121.2276, city: '上海' },
  '松江': { lat: 31.0335, lon: 121.2276, city: '上海' },
  '上海青浦': { lat: 31.1510, lon: 121.1138, city: '上海' },
  '青浦': { lat: 31.1510, lon: 121.1138, city: '上海' },
  '上海奉贤': { lat: 30.9174, lon: 121.4746, city: '上海' },
  '奉贤': { lat: 30.9174, lon: 121.4746, city: '上海' },
  '上海杨浦': { lat: 31.2706, lon: 121.5253, city: '上海' },
  '杨浦': { lat: 31.2706, lon: 121.5253, city: '上海' },
  '上海徐汇': { lat: 31.1889, lon: 121.4364, city: '上海' },
  '徐汇': { lat: 31.1889, lon: 121.4364, city: '上海' },
  '上海黄浦': { lat: 31.2229, lon: 121.4901, city: '上海' },
  '黄浦': { lat: 31.2229, lon: 121.4901, city: '上海' },
  '上海静安': { lat: 31.2291, lon: 121.4364, city: '上海' },
  '静安': { lat: 31.2291, lon: 121.4364, city: '上海' },
  '上海普陀': { lat: 31.2413, lon: 121.3956, city: '上海' },
  '普陀': { lat: 31.2413, lon: 121.3956, city: '上海' },
  '上海虹口': { lat: 31.2613, lon: 121.5063, city: '上海' },
  '虹口': { lat: 31.2613, lon: 121.5063, city: '上海' },
  '上海长宁': { lat: 31.2213, lon: 121.3856, city: '上海' },
  '长宁': { lat: 31.2213, lon: 121.3856, city: '上海' },

  // 广州区县
  '广州天河': { lat: 23.1356, lon: 113.3613, city: '广州' },
  '天河': { lat: 23.1356, lon: 113.3613, city: '广州' },
  '广州越秀': { lat: 23.1287, lon: 113.2645, city: '广州' },
  '越秀': { lat: 23.1287, lon: 113.2645, city: '广州' },
  '广州海珠': { lat: 23.0833, lon: 113.3178, city: '广州' },
  '海珠': { lat: 23.0833, lon: 113.3178, city: '广州' },
  '广州荔湾': { lat: 23.1287, lon: 113.2231, city: '广州' },
  '荔湾': { lat: 23.1287, lon: 113.2231, city: '广州' },
  '广州白云': { lat: 23.1578, lon: 113.2634, city: '广州' },
  '白云': { lat: 23.1578, lon: 113.2634, city: '广州' },
  '广州番禺': { lat: 22.9386, lon: 113.3578, city: '广州' },
  '番禺': { lat: 22.9386, lon: 113.3578, city: '广州' },
  '广州黄埔': { lat: 23.1778, lon: 113.4356, city: '广州' },
  '黄埔': { lat: 23.1778, lon: 113.4356, city: '广州' },
  '广州花都': { lat: 23.3913, lon: 113.2178, city: '广州' },
  '花都': { lat: 23.3913, lon: 113.2178, city: '广州' },
  '广州南沙': { lat: 22.8178, lon: 113.4356, city: '广州' },
  '南沙': { lat: 22.8178, lon: 113.4356, city: '广州' },
  '广州增城': { lat: 23.2906, lon: 113.8123, city: '广州' },
  '增城': { lat: 23.2906, lon: 113.8123, city: '广州' },
  '广州从化': { lat: 23.5456, lon: 113.5878, city: '广州' },
  '从化': { lat: 23.5456, lon: 113.5878, city: '广州' },

  // 深圳区县
  '深圳福田': { lat: 22.5435, lon: 114.0579, city: '深圳' },
  '福田': { lat: 22.5435, lon: 114.0579, city: '深圳' },
  '深圳南山': { lat: 22.5313, lon: 113.9295, city: '深圳' },
  '南山': { lat: 22.5313, lon: 113.9295, city: '深圳' },
  '深圳罗湖': { lat: 22.5480, lon: 114.1255, city: '深圳' },
  '罗湖': { lat: 22.5480, lon: 114.1255, city: '深圳' },
  '深圳宝安': { lat: 22.7213, lon: 113.8826, city: '深圳' },
  '宝安': { lat: 22.7213, lon: 113.8826, city: '深圳' },
  '深圳龙岗': { lat: 22.7213, lon: 114.2513, city: '深圳' },
  '龙岗': { lat: 22.7213, lon: 114.2513, city: '深圳' },
  '深圳龙华': { lat: 22.7145, lon: 114.0456, city: '深圳' },
  '龙华': { lat: 22.7145, lon: 114.0456, city: '深圳' },
  '深圳光明': { lat: 22.7813, lon: 113.9289, city: '深圳' },
  '光明': { lat: 22.7813, lon: 113.9289, city: '深圳' },
  '深圳坪山': { lat: 22.6889, lon: 114.3513, city: '深圳' },
  '坪山': { lat: 22.6889, lon: 114.3513, city: '深圳' },
  '深圳盐田': { lat: 22.5578, lon: 114.2356, city: '深圳' },
  '盐田': { lat: 22.5578, lon: 114.2356, city: '深圳' },

  // 杭州区县
  '杭州西湖': { lat: 30.2478, lon: 120.1313, city: '杭州' },
  '西湖': { lat: 30.2478, lon: 120.1313, city: '杭州' },
  '杭州上城': { lat: 30.2489, lon: 120.1713, city: '杭州' },
  '上城': { lat: 30.2489, lon: 120.1713, city: '杭州' },
  '杭州拱墅': { lat: 30.3189, lon: 120.1313, city: '杭州' },
  '拱墅': { lat: 30.3189, lon: 120.1313, city: '杭州' },
  '杭州滨江': { lat: 30.2089, lon: 120.2113, city: '杭州' },
  '滨江': { lat: 30.2089, lon: 120.2113, city: '杭州' },
  '杭州萧山': { lat: 30.1789, lon: 120.2656, city: '杭州' },
  '萧山': { lat: 30.1789, lon: 120.2656, city: '杭州' },
  '杭州余杭': { lat: 30.2956, lon: 119.9789, city: '杭州' },
  '余杭': { lat: 30.2956, lon: 119.9789, city: '杭州' },
  '杭州临平': { lat: 30.4289, lon: 120.3013, city: '杭州' },
  '临平': { lat: 30.4289, lon: 120.3013, city: '杭州' },
  '杭州钱塘': { lat: 30.5713, lon: 120.4356, city: '杭州' },
  '钱塘': { lat: 30.5713, lon: 120.4356, city: '杭州' },
  '杭州富阳': { lat: 30.0489, lon: 119.9513, city: '杭州' },
  '富阳': { lat: 30.0489, lon: 119.9513, city: '杭州' },
  '杭州临安': { lat: 30.2313, lon: 119.7289, city: '杭州' },
  '临安': { lat: 30.2313, lon: 119.7289, city: '杭州' },

  // 武汉区县
  '武汉武昌': { lat: 30.5713, lon: 114.3056, city: '武汉' },
  '武昌': { lat: 30.5713, lon: 114.3056, city: '武汉' },
  '武汉江岸': { lat: 30.6013, lon: 114.2913, city: '武汉' },
  '江岸': { lat: 30.6013, lon: 114.2913, city: '武汉' },
  '武汉江汉': { lat: 30.5789, lon: 114.2713, city: '武汉' },
  '江汉': { lat: 30.5789, lon: 114.2713, city: '武汉' },
  '武汉硚口': { lat: 30.5656, lon: 114.2656, city: '武汉' },
  '硚口': { lat: 30.5656, lon: 114.2656, city: '武汉' },
  '武汉汉阳': { lat: 30.5513, lon: 114.2313, city: '武汉' },
  '汉阳': { lat: 30.5513, lon: 114.2313, city: '武汉' },
  '武汉青山': { lat: 30.6389, lon: 114.3956, city: '武汉' },
  '青山': { lat: 30.6389, lon: 114.3956, city: '武汉' },
  '武汉洪山': { lat: 30.5489, lon: 114.3413, city: '武汉' },
  '洪山': { lat: 30.5489, lon: 114.3413, city: '武汉' },
  '武汉东西湖': { lat: 30.6213, lon: 114.1389, city: '武汉' },
  '东西湖': { lat: 30.6213, lon: 114.1389, city: '武汉' },
  '武汉黄陂': { lat: 30.7956, lon: 114.3613, city: '武汉' },
  '黄陂': { lat: 30.7956, lon: 114.3613, city: '武汉' },
  '武汉江夏': { lat: 30.3489, lon: 114.3213, city: '武汉' },
  '江夏': { lat: 30.3489, lon: 114.3213, city: '武汉' },
  '武汉蔡甸': { lat: 30.5813, lon: 114.0289, city: '武汉' },
  '蔡甸': { lat: 30.5813, lon: 114.0289, city: '武汉' },
  '武汉新洲': { lat: 30.8413, lon: 114.5356, city: '武汉' },
  '新洲': { lat: 30.8413, lon: 114.5356, city: '武汉' },

  // 西安区县
  '西安雁塔': { lat: 34.2156, lon: 108.9389, city: '西安' },
  '雁塔': { lat: 34.2156, lon: 108.9389, city: '西安' },
  '西安莲湖': { lat: 34.2689, lon: 108.9389, city: '西安' },
  '莲湖': { lat: 34.2689, lon: 108.9389, city: '西安' },
  '西安新城': { lat: 34.2689, lon: 108.9613, city: '西安' },
  '新城': { lat: 34.2689, lon: 108.9613, city: '西安' },
  '西安碑林': { lat: 34.2489, lon: 108.9456, city: '西安' },
  '碑林': { lat: 34.2489, lon: 108.9456, city: '西安' },
  '西安灞桥': { lat: 34.2789, lon: 109.0289, city: '西安' },
  '灞桥': { lat: 34.2789, lon: 109.0289, city: '西安' },
  '西安未央': { lat: 34.2913, lon: 108.9513, city: '西安' },
  '未央': { lat: 34.2913, lon: 108.9513, city: '西安' },
  '西安长安': { lat: 34.0713, lon: 108.9113, city: '西安' },
  '长安': { lat: 34.0713, lon: 108.9113, city: '西安' },
  '西安临潼': { lat: 34.3689, lon: 109.2134, city: '西安' },
  '临潼': { lat: 34.3689, lon: 109.2134, city: '西安' },
  '西安阎良': { lat: 34.6613, lon: 109.2289, city: '西安' },
  '阎良': { lat: 34.6613, lon: 109.2289, city: '西安' },
  '西安高陵': { lat: 34.5313, lon: 109.0889, city: '西安' },
  '高陵': { lat: 34.5313, lon: 109.0889, city: '西安' },

  // 重庆区县
  '重庆渝北': { lat: 29.7189, lon: 106.6313, city: '重庆' },
  '渝北': { lat: 29.7189, lon: 106.6313, city: '重庆' },
  '重庆江北': { lat: 29.6089, lon: 106.5713, city: '重庆' },
  '江北': { lat: 29.6089, lon: 106.5713, city: '重庆' },
  '重庆渝中': { lat: 29.5513, lon: 106.5613, city: '重庆' },
  '渝中': { lat: 29.5513, lon: 106.5613, city: '重庆' },
  '重庆沙坪坝': { lat: 29.5413, lon: 106.4589, city: '重庆' },
  '沙坪坝': { lat: 29.5413, lon: 106.4589, city: '重庆' },
  '重庆九龙坡': { lat: 29.5013, lon: 106.5189, city: '重庆' },
  '九龙坡': { lat: 29.5013, lon: 106.5189, city: '重庆' },
  '重庆南岸': { lat: 29.5289, lon: 106.5613, city: '重庆' },
  '南岸': { lat: 29.5289, lon: 106.5613, city: '重庆' },
  '重庆大渡口': { lat: 29.4789, lon: 106.4813, city: '重庆' },
  '大渡口': { lat: 29.4789, lon: 106.4813, city: '重庆' },
  '重庆巴南': { lat: 29.3813, lon: 106.5189, city: '重庆' },
  '巴南': { lat: 29.3813, lon: 106.5189, city: '重庆' },
  '重庆北碚': { lat: 29.8089, lon: 106.3956, city: '重庆' },
  '北碚': { lat: 29.8089, lon: 106.3956, city: '重庆' },
  '重庆涪陵': { lat: 29.7035, lon: 107.3906, city: '重庆' },
  '涪陵': { lat: 29.7035, lon: 107.3906, city: '重庆' },
  '重庆万州': { lat: 30.8089, lon: 108.4089, city: '重庆' },
  '万州': { lat: 30.8089, lon: 108.4089, city: '重庆' },
  '重庆璧山': { lat: 29.5956, lon: 106.2289, city: '重庆' },
  '璧山': { lat: 29.5956, lon: 106.2289, city: '重庆' },
  '重庆长寿': { lat: 29.8569, lon: 107.0748, city: '重庆' },
  '长寿': { lat: 29.8569, lon: 107.0748, city: '重庆' },
  '重庆江津': { lat: 29.2906, lon: 106.2548, city: '重庆' },
  '江津': { lat: 29.2906, lon: 106.2548, city: '重庆' },
  '重庆合川': { lat: 29.9713, lon: 106.2769, city: '重庆' },
  '合川': { lat: 29.9713, lon: 106.2769, city: '重庆' },
  '重庆永川': { lat: 29.3569, lon: 105.9278, city: '重庆' },
  '永川': { lat: 29.3569, lon: 105.9278, city: '重庆' },
  '重庆大足': { lat: 29.5256, lon: 105.7313, city: '重庆' },
  '大足': { lat: 29.5256, lon: 105.7313, city: '重庆' },
  '重庆铜梁': { lat: 29.8456, lon: 106.0313, city: '重庆' },
  '铜梁': { lat: 29.8456, lon: 106.0313, city: '重庆' },
  '重庆潼南': { lat: 30.1889, lon: 105.8413, city: '重庆' },
  '潼南': { lat: 30.1889, lon: 105.8413, city: '重庆' },
  '重庆荣昌': { lat: 29.4056, lon: 105.5913, city: '重庆' },
  '荣昌': { lat: 29.4056, lon: 105.5913, city: '重庆' },
  '重庆开州': { lat: 31.1613, lon: 108.3856, city: '重庆' },
  '开州': { lat: 31.1613, lon: 108.3856, city: '重庆' },
  '重庆云阳': { lat: 30.9313, lon: 108.7013, city: '重庆' },
  '云阳': { lat: 30.9313, lon: 108.7013, city: '重庆' },
  '重庆奉节': { lat: 31.0156, lon: 109.4656, city: '重庆' },
  '奉节': { lat: 31.0156, lon: 109.4656, city: '重庆' },
  '重庆巫山': { lat: 31.0763, lon: 109.8789, city: '重庆' },
  '巫山': { lat: 31.0763, lon: 109.8789, city: '重庆' },
  '重庆巫溪': { lat: 31.3989, lon: 109.5289, city: '重庆' },
  '巫溪': { lat: 31.3989, lon: 109.5289, city: '重庆' },
  '重庆城口': { lat: 31.9513, lon: 108.6689, city: '重庆' },
  '城口': { lat: 31.9513, lon: 108.6689, city: '重庆' },
  '重庆丰都': { lat: 29.9713, lon: 107.7313, city: '重庆' },
  '丰都': { lat: 29.9713, lon: 107.7313, city: '重庆' },
  '重庆垫江': { lat: 30.3256, lon: 107.3513, city: '重庆' },
  '垫江': { lat: 30.3256, lon: 107.3513, city: '重庆' },
  '重庆忠县': { lat: 30.2989, lon: 107.9013, city: '重庆' },
  '忠县': { lat: 30.2989, lon: 107.9013, city: '重庆' },
  '重庆梁平': { lat: 30.6713, lon: 107.8013, city: '重庆' },
  '梁平': { lat: 30.6713, lon: 107.8013, city: '重庆' },
};

// 获取城市的区县列表
function getCityDistricts(city) {
  const cityDistricts = [];
  for (const key in LOCAL_DISTRICTS) {
    if (LOCAL_DISTRICTS[key].city === city) {
      const districtName = key.replace(city, '');
      if (districtName && !cityDistricts.includes(districtName)) {
        cityDistricts.push(districtName);
      }
    }
  }
  return cityDistricts;
}

export default function Weather({ settings, onUpdateSettings }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editingCity, setEditingCity] = useState(false);
  const [cityInput, setCityInput] = useState(settings?.city || '');
  const [selectedCity, setSelectedCity] = useState(settings?.city || '');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const cityCache = useRef({});
  const lastCheck = useRef(0);
  const notifiedToday = useRef(false);
  const isFirstLoad = useRef(true);

  // 检查是否应该推送雨天提醒
  const checkRainNotification = useCallback((weatherInfo) => {
    if (!weatherInfo?.isRainy) return;
    if (settings?.enabledNotifications?.weather === false) return;

    const today = new Date().toDateString();
    const lastRainAlert = localStorage.getItem('lastRainAlert');

    if (lastRainAlert !== today && !notifiedToday.current) {
      notifiedToday.current = true;
      localStorage.setItem('lastRainAlert', today);

      setTimeout(() => {
        try {
          window.electronAPI?.showNotification?.(
            '🌂 雨伞提醒',
            `${weatherInfo.city} 今天${weatherInfo.description}，出门记得带伞！`
          );
        } catch (e) {
          console.error('发送提醒失败:', e);
        }
      }, 3000);
    }
  }, [settings?.enabledNotifications?.weather]);

  // 获取天气数据
  const fetchWeather = async (locationName, coords) => {
    const cacheKey = `${coords.lat},${coords.lon}`;

    if (cityCache.current[cacheKey]) {
      console.log('使用缓存天气数据');
      setWeather(cityCache.current[cacheKey]);
      checkRainNotification(cityCache.current[cacheKey]);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&timezone=auto`
      );

      if (!weatherRes.ok) {
        throw new Error('Weather API failed: ' + weatherRes.status);
      }

      const weatherData = await weatherRes.json();
      const current = weatherData.current;

      const weatherInfo = {
        city: locationName,
        temp: Math.round(current.temperature_2m),
        humidity: current.relative_humidity_2m,
        wind: Math.round(current.wind_speed_10m),
        code: current.weather_code,
        isDay: current.is_day === 1,
        description: WEATHER_CODES[current.weather_code]?.zh || '未知',
        icon: WEATHER_CODES[current.weather_code]?.icon || '❓',
        isRainy: RAIN_CODES.includes(current.weather_code),
        updatedAt: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        coords: coords,
      };

      console.log('天气获取成功:', weatherInfo);
      cityCache.current[cacheKey] = weatherInfo;
      setWeather(weatherInfo);
      checkRainNotification(weatherInfo);

    } catch (err) {
      console.error('Weather fetch error:', err);
      setError('获取天气失败: ' + err.message);
    }

    setLoading(false);
  };

  // 选择城市
  const selectCity = (city) => {
    setSelectedCity(city);
    setSelectedDistrict('');
    setCityInput(city);
  };

  // 选择区县
  const selectDistrict = (district) => {
    const fullName = selectedCity + district;
    const coords = LOCAL_DISTRICTS[fullName] || LOCAL_DISTRICTS[district];

    if (coords) {
      setSelectedDistrict(district);
      setCityInput(district);

      const newSettings = {
        ...settings,
        city: district,
        cityCoords: { lat: coords.lat, lon: coords.lon }
      };
      onUpdateSettings(newSettings);
      fetchWeather(district, { lat: coords.lat, lon: coords.lon });
      setEditingCity(false);
    }
  };

  // 加载天气
  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;

      const city = settings?.city;
      const coords = settings?.cityCoords;

      if (city && coords) {
        fetchWeather(city, coords);
      } else if (city) {
        // 尝试从本地数据库查找
        const localData = LOCAL_DISTRICTS[city] || LOCAL_DISTRICTS[city.replace(/市$/, '')];
        if (localData) {
          fetchWeather(city, { lat: localData.lat, lon: localData.lon });
        } else {
          // 使用城市坐标
          const cityCoords = CITY_COORDS[city] || CITY_COORDS[city.replace(/市$/, '')];
          if (cityCoords) {
            fetchWeather(city, cityCoords);
          }
        }
      }
    }
  }, []);

  // 定时刷新
  useEffect(() => {
    const interval = setInterval(() => {
      if (weather?.coords) {
        const now = Date.now();
        const intervalMinutes = settings?.weatherCheckInterval || 60;
        if (now - lastCheck.current > intervalMinutes * 60 * 1000) {
          lastCheck.current = now;
          console.log('定时刷新天气...');
          fetchWeather(weather.city, weather.coords);
        }
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [weather?.coords, settings?.weatherCheckInterval]);

  // 重置每日通知标志
  useEffect(() => {
    const checkNewDay = () => {
      const today = new Date().toDateString();
      const lastCheckDay = localStorage.getItem('lastWeatherCheckDay');
      if (lastCheckDay !== today) {
        notifiedToday.current = false;
        localStorage.setItem('lastWeatherCheckDay', today);
      }
    };
    checkNewDay();
    const interval = setInterval(checkNewDay, 60000);
    return () => clearInterval(interval);
  }, []);

  function handleRefresh() {
    if (weather?.coords) {
      fetchWeather(weather.city, weather.coords);
    }
  }

  // 获取当前城市的区县
  const currentDistricts = getCityDistricts(selectedCity || settings?.city?.replace(/市$/, '') || '');

  return (
    <div className="weather-module">
      {editingCity ? (
        <div className="city-edit">
          <div className="city-select-section">
            <div className="section-label">选择城市：</div>
            <div className="city-grid">
              {Object.keys(CITY_COORDS).map(city => (
                <button
                  key={city}
                  className={`city-btn ${selectedCity === city || settings?.city === city ? 'active' : ''}`}
                  onClick={() => selectCity(city)}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {currentDistricts.length > 0 && (
            <div className="district-select-section">
              <div className="section-label">{selectedCity || settings?.city} - 选择区县：</div>
              <div className="district-grid">
                {currentDistricts.map(district => (
                  <button
                    key={district}
                    className={`district-btn ${selectedDistrict === district ? 'active' : ''}`}
                    onClick={() => selectDistrict(district)}
                  >
                    {district}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="city-edit-buttons">
            <button onClick={() => setEditingCity(false)}>取消</button>
          </div>
        </div>
      ) : (
        <div className="weather-info">
          {loading ? (
            <span className="loading">⏳ 正在获取天气...</span>
          ) : error ? (
            <div className="error-wrapper">
              <span className="error">{error}</span>
              <button className="retry-btn" onClick={handleRefresh}>🔄 重试</button>
            </div>
          ) : weather ? (
            <>
              <div className="weather-main" onClick={() => {
                setSelectedCity(settings?.city || '');
                setEditingCity(true);
              }}>
                <span className="city">
                  📍 {weather.city}
                </span>
                <span className="icon">{weather.icon}</span>
                <span className="temp">{weather.temp}°C</span>
              </div>
              <div className="weather-details">
                <span className="detail">💧 湿度 {weather.humidity}%</span>
                <span className="detail">💨 风速 {weather.wind} km/h</span>
                {weather.isRainy && <span className="umbrella">🌂 记得带伞</span>}
                <button className="refresh-btn" onClick={(e) => { e.stopPropagation(); handleRefresh(); }} title="刷新天气">🔄</button>
              </div>
              <div className="weather-update-time">更新于 {weather.updatedAt}</div>
            </>
          ) : (
            <span className="placeholder" onClick={() => setEditingCity(true)}>
              📍 点击设置位置
            </span>
          )}
        </div>
      )}
    </div>
  );
}
