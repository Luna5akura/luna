import React, { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import './RandomFont.css';

const RandomFont: React.FC = () => {
  // ==========================================
  // 所有字体合并为单一全局池（与输入文本语言无关）
  // ==========================================
  const allFonts = useMemo(() => [
    // 英文池
    'Kreeper', 'Calvera', 'FifthAgent', 'Chettavissto', 'Deberta',
    'Aabukeyan', 'AgreePersonalThin', 'GoodTiming', 'AvenueMadison',
    'MaassSlicerItalic', 'Bauhaus93', 'OV', 'BlackAcute', 'PixelFont12',
    'BlackFlag', 'RealityHyper', 'BostonCaps', 'Jasmin',
    // 中文池
    'BaiTuoHeLiMa', 'FangZhengBeiWeiKaiShu', 'FangZhengRuiSuTi',
    'FusionPixelZH', 'FangZhengSongTiKai', 'DFSoGe7',
    // 日文池
    'AOTFHaseTopPostD',
  ], []);

  // 语言检测（仅用于显示框，与字体选择无关）
  const detectLanguage = (text: string): 'en' | 'zh' | 'ja' => {
    if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return 'ja';
    if (/[\u4e00-\u9fa5]/.test(text)) return 'zh';
    return 'en';
  };

  // 随机选取字体（从全局池中随机）
  const getRandomFont = useCallback(() => {
    return allFonts[Math.floor(Math.random() * allFonts.length)];
  }, [allFonts]);

  // 演示文本
  const [inputText, setInputText] = useState(
    'Welcome to LUNA WORLD\n欢迎来到赛博世界\nようこそ LUNA WORLD へ'
  );
  const [currentFont, setCurrentFont] = useState(getRandomFont);
  const currentLang = detectLanguage(inputText);

  // 手动重新随机字体（完全独立于输入文本）
  const handleReroll = () => {
    setCurrentFont(getRandomFont());
  };

  return (
    <motion.div
      className="site-page relative min-h-screen overflow-x-hidden pb-24 cursor-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >

      {/* 页面标题（保持赛博风格） */}
      <div className="relative z-10 pt-16 md:pt-28 pb-8 text-center">
        <h1 className="site-title">
          RANDOM<span className="text-cyan-400">.</span>FONT
        </h1>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        {/* 输入区 */}
        <div className="site-panel relative mb-6 p-5 md:p-6">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-40 resize-none bg-transparent font-mono text-lg text-slate-300 outline-none"
            placeholder="在此输入任意文本（支持英文 / 中文 / 日文）..."
          />
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex min-w-0 flex-wrap items-center gap-3 break-all font-mono text-xs">
              <span className="text-[var(--text-mid)]">当前语言: {currentLang.toUpperCase()}</span>
              <span className="text-[var(--text-mid)]">当前字体: {currentFont}</span>
            </div>
            <button
              onClick={handleReroll}
              className="site-control px-8 py-3 text-sm"
            >
              REROLL FONT
            </button>
          </div>
        </div>

        {/* 实时预览区 */}
        <div className="site-panel flex min-h-[420px] items-center justify-center p-5 md:p-12 text-center">
          <motion.p
            key={currentFont}
            className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] text-3xl sm:text-4xl md:text-5xl leading-relaxed max-w-2xl"
            style={{ fontFamily: currentFont }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {inputText || '请输入文本以触发随机字体'}
          </motion.p>
        </div>

        {/* 说明 */}
        <div className="mt-12 text-center font-mono text-xs text-slate-500">
          输入任意文本 → “当前语言”显示框实时更新<br />
          点击 REROLL FONT → 从全局字体库中随机选取（与输入语言无关）
        </div>
      </div>
    </motion.div>
  );
};

export default RandomFont;
