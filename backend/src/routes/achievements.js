const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const achievementService = require('../services/achievementService');

// @route   GET /api/v1/achievements
// @desc    Get user achievement overview
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const overview = await achievementService.getAchievementOverview(req.user._id);

    res.json(overview);
  } catch (error) {
    console.error('Get achievement overview error:', error);
    res.status(500).json({
      message: 'Failed to fetch achievement overview',
      error: error.message
    });
  }
});

// @route   GET /api/v1/achievements/badges
// @desc    Get user badges list
// @access  Private
router.get('/badges', auth, async (req, res) => {
  try {
    const badgesData = await achievementService.getUserBadges(req.user._id);

    res.json(badgesData);
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({
      message: 'Failed to fetch badges',
      error: error.message
    });
  }
});

// @route   GET /api/v1/achievements/streak
// @desc    Get user streak information
// @access  Private
router.get('/streak', auth, async (req, res) => {
  try {
    const streakInfo = await achievementService.getStreakInfo(req.user._id);

    res.json(streakInfo);
  } catch (error) {
    console.error('Get streak error:', error);
    res.status(500).json({
      message: 'Failed to fetch streak information',
      error: error.message
    });
  }
});

// @route   GET /api/v1/achievements/level
// @desc    Get user level information
// @access  Private
router.get('/level', auth, async (req, res) => {
  try {
    const levelInfo = await achievementService.getLevelInfo(req.user._id);

    res.json(levelInfo);
  } catch (error) {
    console.error('Get level error:', error);
    res.status(500).json({
      message: 'Failed to fetch level information',
      error: error.message
    });
  }
});

// @route   POST /api/v1/achievements/check
// @desc    Check and unlock new achievements
// @access  Private
router.post('/check', auth, async (req, res) => {
  try {
    const userId = req.user._id;

    // 배지 언락 체크 (통계 자동 업데이트 포함)
    const { newBadges, achievement } = await achievementService.checkAndUnlockBadges(userId);

    // 레벨 재계산
    const oldLevel = achievement.level;
    const newLevel = achievement.calculateLevel();
    if (newLevel !== achievement.level) {
      achievement.level = newLevel;
      await achievement.save();
    }

    const leveledUp = newLevel > oldLevel;

    res.json({
      newBadges,
      leveledUp,
      currentLevel: achievement.level,
      currentExperience: achievement.experience
    });
  } catch (error) {
    console.error('Check achievements error:', error);
    res.status(500).json({
      message: 'Failed to check achievements',
      error: error.message
    });
  }
});

module.exports = router;
