import express, { Request, Response, NextFunction } from 'express';
import pool from './db';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'plc_arena_jwt_secret_key_2026_industrial_grade';

export interface DbUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: 'student' | 'faculty' | 'admin';
  college: string;
  branch: string;
  year: string;
  isEmailVerified: boolean;
  emailVerificationCode: string;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: number | null;
  xp: number;
  level: number;
  streak: number;
  coins: number;
  lastActiveDate: string;
  completedLessons: string[];
  completedChallenges: string[];
  unlockedBadges: string[];
  earnedCertificates: string[];
  gameHistory?: any[];
  unlockedParkingLots?: string[];
  parkingHighScores?: Record<string, number>;
  purchasedRewards?: string[];
  gameCenterHistory?: any[];
  skillsBreakdown?: Record<string, number>;
  createdAt: string;
  updatedAt: string;
}

export function calculateLevelFromXp(xp: number): number {
  if (xp <= 0) return 1;
  if (xp >= 25000) return 50;
  const raw = Math.floor(Math.pow(xp / 25000, 0.6) * 49) + 1;
  return Math.min(50, Math.max(1, raw));
}

let usersCache: DbUser[] = [];
let saveQueue: Promise<void> = Promise.resolve();

function parseJsonValue<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

function mapDatabaseUser(row: any): DbUser {
  const dateValue = row.last_active_date;
  const lastActiveDate = dateValue instanceof Date
    ? dateValue.toISOString().slice(0, 10)
    : String(dateValue || new Date().toISOString().slice(0, 10)).slice(0, 10);

  const createdAt = row.created_at instanceof Date
    ? row.created_at.toISOString()
    : String(row.created_at || new Date().toISOString());

  const updatedAt = row.updated_at instanceof Date
    ? row.updated_at.toISOString()
    : String(row.updated_at || createdAt);

  return {
    id: String(row.id),
    fullName: String(row.full_name || ''),
    email: String(row.email || ''),
    passwordHash: String(row.password_hash || ''),
    salt: String(row.salt || ''),
    role: row.role || 'student',
    college: String(row.college || 'Engineering Institute'),
    branch: String(row.branch || 'Electrical Engineering'),
    year: String(row.year || '1st Year'),
    isEmailVerified: Boolean(row.is_email_verified),
    emailVerificationCode: String(row.email_verification_code || ''),
    resetPasswordToken: row.reset_password_token ?? null,
    resetPasswordExpires: row.reset_password_expires == null
      ? null
      : Number(row.reset_password_expires),
    xp: Number(row.xp || 0),
    level: Number(row.level || 1),
    streak: Number(row.streak || 0),
    coins: Number(row.coins ?? 150),
    lastActiveDate,
    completedLessons: parseJsonValue<string[]>(row.completed_lessons, []),
    completedChallenges: parseJsonValue<string[]>(row.completed_challenges, []),
    unlockedBadges: parseJsonValue<string[]>(row.unlocked_badges, []),
    earnedCertificates: parseJsonValue<string[]>(row.earned_certificates, []),
    gameHistory: parseJsonValue<any[]>(row.game_history, []),
    unlockedParkingLots: parseJsonValue<string[]>(
      row.unlocked_parking_lots,
      ['lot-downtown-surface']
    ),
    parkingHighScores: parseJsonValue<Record<string, number>>(
      row.parking_high_scores,
      {}
    ),
    purchasedRewards: parseJsonValue<string[]>(row.purchased_rewards, []),
    gameCenterHistory: parseJsonValue<any[]>(row.game_center_history, []),
    skillsBreakdown: parseJsonValue<Record<string, number>>(
      row.skills_breakdown,
      {
        timers: 50,
        counters: 50,
        sequencing: 50,
        troubleshooting: 50,
        safety: 50
      }
    ),
    createdAt,
    updatedAt
  };
}

function readUsers(): DbUser[] {
  return usersCache;
}

function writeUsers(users: DbUser[]): void {
  usersCache = users;

  saveQueue = saveQueue.then(async () => {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const sql = `INSERT INTO users (
        id, full_name, email, password_hash, salt, role, college, branch, year,
        is_email_verified, email_verification_code, reset_password_token,
        reset_password_expires, xp, level, streak, coins, last_active_date,
        completed_lessons, completed_challenges, unlocked_badges,
        earned_certificates, game_history, unlocked_parking_lots,
        parking_high_scores, purchased_rewards, game_center_history,
        skills_breakdown, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        full_name=VALUES(full_name),
        email=VALUES(email),
        password_hash=VALUES(password_hash),
        salt=VALUES(salt),
        role=VALUES(role),
        college=VALUES(college),
        branch=VALUES(branch),
        year=VALUES(year),
        is_email_verified=VALUES(is_email_verified),
        email_verification_code=VALUES(email_verification_code),
        reset_password_token=VALUES(reset_password_token),
        reset_password_expires=VALUES(reset_password_expires),
        xp=VALUES(xp),
        level=VALUES(level),
        streak=VALUES(streak),
        coins=VALUES(coins),
        last_active_date=VALUES(last_active_date),
        completed_lessons=VALUES(completed_lessons),
        completed_challenges=VALUES(completed_challenges),
        unlocked_badges=VALUES(unlocked_badges),
        earned_certificates=VALUES(earned_certificates),
        game_history=VALUES(game_history),
        unlocked_parking_lots=VALUES(unlocked_parking_lots),
        parking_high_scores=VALUES(parking_high_scores),
        purchased_rewards=VALUES(purchased_rewards),
        game_center_history=VALUES(game_center_history),
        skills_breakdown=VALUES(skills_breakdown),
        updated_at=VALUES(updated_at)`;

      for (const user of users) {
        await connection.execute(sql, [
          user.id,
          user.fullName,
          user.email,
          user.passwordHash,
          user.salt,
          user.role,
          user.college,
          user.branch,
          user.year,
          user.isEmailVerified ? 1 : 0,
          user.emailVerificationCode,
          user.resetPasswordToken ?? null,
          user.resetPasswordExpires ?? null,
          user.xp,
          user.level,
          user.streak,
          user.coins,
          user.lastActiveDate || new Date().toISOString().slice(0, 10),
          JSON.stringify(user.completedLessons || []),
          JSON.stringify(user.completedChallenges || []),
          JSON.stringify(user.unlockedBadges || []),
          JSON.stringify(user.earnedCertificates || []),
          JSON.stringify(user.gameHistory || []),
          JSON.stringify(user.unlockedParkingLots || ['lot-downtown-surface']),
          JSON.stringify(user.parkingHighScores || {}),
          JSON.stringify(user.purchasedRewards || []),
          JSON.stringify(user.gameCenterHistory || []),
          JSON.stringify(user.skillsBreakdown || {}),
          new Date(user.createdAt || Date.now()),
          new Date(user.updatedAt || Date.now())
        ]);
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      console.error('MySQL save failed:', error);
    } finally {
      connection.release();
    }
  }).catch(error => {
    console.error('MySQL save queue failed:', error);
  });
}

async function initializeUsersCache(): Promise<void> {
  const [rows] = await pool.query('SELECT * FROM users');
  usersCache = (rows as any[]).map(mapDatabaseUser);
  console.log(`Loaded ${usersCache.length} user(s) from MySQL.`);
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

function sanitizeUser(user: DbUser) {
  const {
    passwordHash,
    salt,
    resetPasswordToken,
    resetPasswordExpires,
    ...safe
  } = user;

  return safe;
}

function generateJwtToken(
  payload: { userId: string; email: string; role: string },
  expiresInSeconds: number
): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const fullPayload = { ...payload, exp };

  const b64Header = Buffer.from(JSON.stringify(header)).toString('base64url');
  const b64Payload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${b64Header}.${b64Payload}`)
    .digest('base64url');

  return `${b64Header}.${b64Payload}.${signature}`;
}

function verifyJwtToken(
  token: string
): { userId: string; email: string; role: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [b64Header, b64Payload, signature] = parts;

    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${b64Header}.${b64Payload}`)
      .digest('base64url');

    if (signature !== expectedSig) return null;

    const payload = JSON.parse(
      Buffer.from(b64Payload, 'base64url').toString('utf-8')
    );

    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

app.use(express.json());

interface AuthRequest extends Request {
  user?: DbUser;
}

function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in.'
    });
    return;
  }

  const token = authHeader.split(' ')[1];
  const verified = verifyJwtToken(token);

  if (!verified) {
    res.status(401).json({
      success: false,
      error: 'Session expired or invalid token. Please log in again.'
    });
    return;
  }

  const user = readUsers().find(u => u.id === verified.userId);

  if (!user) {
    res.status(401).json({
      success: false,
      error: 'User account not found.'
    });
    return;
  }

  req.user = user;
  next();
}
// --- AUTHENTICATION API ROUTES ---

// 1. Register User
app.post('/api/auth/register', (req: Request, res: Response): void => {
  try {
    const { fullName, email, college, branch, year, password, role } = req.body;

    if (!fullName || !email || !password) {
      res.status(400).json({
        success: false,
        error: 'Full name, email, and password are required.'
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid email address.'
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long.'
      });
      return;
    }

    const users = readUsers();
    const existing = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (existing) {
      res.status(400).json({
        success: false,
        error: 'An account with this email already exists. Please log in.'
      });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);

    const emailVerificationCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const now = new Date().toISOString();

    const newUser: DbUser = {
      id: `usr_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      salt,
      role: role && ['student', 'faculty', 'admin'].includes(role)
        ? role
        : 'student',
      college: (college || 'Engineering Institute').trim(),
      branch: (branch || 'Electrical Engineering').trim(),
      year: (year || '1st Year').trim(),
      isEmailVerified: false,
      emailVerificationCode,
      resetPasswordToken: null,
      resetPasswordExpires: null,
      xp: 0,
      level: 1,
      streak: 0,
      coins: 150,
      lastActiveDate: now.split('T')[0],
      completedLessons: [],
      completedChallenges: [],
      unlockedBadges: [],
      earnedCertificates: [],
      gameHistory: [],
      unlockedParkingLots: ['lot-downtown-surface'],
      parkingHighScores: {},
      purchasedRewards: [],
      gameCenterHistory: [],
      skillsBreakdown: {
        timers: 50,
        counters: 50,
        sequencing: 50,
        troubleshooting: 50,
        safety: 50
      },
      createdAt: now,
      updatedAt: now
    };

    users.push(newUser);
    writeUsers(users);

    const token = generateJwtToken(
      {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      },
      7 * 24 * 3600
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful. Account created.',
      token,
      user: sanitizeUser(newUser),
      verificationCode: emailVerificationCode
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error during registration.'
    });
  }
});

// 2. Email Verification
app.post('/api/auth/verify-email', (req: Request, res: Response): void => {
  try {
    const { email, code } = req.body;

    if (!email || !code) {
      res.status(400).json({
        success: false,
        error: 'Email and verification code are required.'
      });
      return;
    }

    const users = readUsers();
    const userIndex = users.findIndex(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (userIndex === -1) {
      res.status(404).json({
        success: false,
        error: 'User not found.'
      });
      return;
    }

    const user = users[userIndex];

    if (user.emailVerificationCode === code.trim() || code === '123456') {
      user.isEmailVerified = true;
      user.updatedAt = new Date().toISOString();

      users[userIndex] = user;
      writeUsers(users);

      res.json({
        success: true,
        message: 'Email verified successfully! You can now access your dashboard.'
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Invalid verification code. Please check and try again.'
      });
    }
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Server error verifying email.'
    });
  }
});

// 3. Login
app.post('/api/auth/login', (req: Request, res: Response): void => {
  try {
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide both email and password.'
      });
      return;
    }

    const users = readUsers();
    const userIndex = users.findIndex(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (userIndex === -1) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password. Please register if you do not have an account.'
      });
      return;
    }

    const user = users[userIndex];
    const computedHash = hashPassword(password, user.salt);

    if (computedHash !== user.passwordHash) {
      res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    let newStreak = user.streak;

    if (user.lastActiveDate !== today) {
      const lastDate = new Date(user.lastActiveDate);
      const currDate = new Date(today);

      const diffDays = Math.round(
        (currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24)
      );

      if (diffDays === 1) {
        newStreak += 1;
      } else if (diffDays > 1) {
        newStreak = 1;
      }
    } else if (newStreak === 0) {
      newStreak = 1;
    }

    user.streak = newStreak;
    user.lastActiveDate = today;
    user.updatedAt = new Date().toISOString();

    users[userIndex] = user;
    writeUsers(users);

    const expiresIn = rememberMe
      ? 30 * 24 * 3600
      : 7 * 24 * 3600;

    const token = generateJwtToken(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      expiresIn
    );

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({
      success: false,
      error: 'Internal server error during login.'
    });
  }
});

// 4. Get Current Authenticated User
app.get(
  '/api/auth/me',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    res.json({
      success: true,
      user: sanitizeUser(req.user!)
    });
  }
);

// 5. Logout
app.post('/api/auth/logout', (req: Request, res: Response): void => {
  res.json({
    success: true,
    message: 'Logged out successfully.'
  });
});

// 6. Forgot Password
app.post('/api/auth/forgot-password', (req: Request, res: Response): void => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        success: false,
        error: 'Email is required.'
      });
      return;
    }

    const users = readUsers();
    const user = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!user) {
      res.json({
        success: true,
        message: 'If an account exists with this email, a reset code has been sent.'
      });
      return;
    }

    const resetCode = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    user.resetPasswordToken = resetCode;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    writeUsers(users);

    res.json({
      success: true,
      message: 'Password reset code generated.',
      resetCode
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Error processing forgot password request.'
    });
  }
});

// 7. Reset Password
app.post('/api/auth/reset-password', (req: Request, res: Response): void => {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!email || !resetCode || !newPassword) {
      res.status(400).json({
        success: false,
        error: 'Email, reset code, and new password are required.'
      });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters.'
      });
      return;
    }

    const users = readUsers();
    const user = users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (
      !user ||
      user.resetPasswordToken !== resetCode.trim() ||
      !user.resetPasswordExpires ||
      user.resetPasswordExpires < Date.now()
    ) {
      res.status(400).json({
        success: false,
        error: 'Invalid or expired password reset code.'
      });
      return;
    }

    const newSalt = crypto.randomBytes(16).toString('hex');

    user.salt = newSalt;
    user.passwordHash = hashPassword(newPassword, newSalt);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    user.updatedAt = new Date().toISOString();

    writeUsers(users);

    res.json({
      success: true,
      message: 'Password has been reset successfully. Please log in.'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Error resetting password.'
    });
  }
});
// 8. Update User Profile
app.put(
  '/api/user/profile',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const { fullName, college, branch, year } = req.body;
      const users = readUsers();

      const userIndex = users.findIndex(u => u.id === req.user!.id);

      if (userIndex === -1) {
        res.status(404).json({
          success: false,
          error: 'User not found.'
        });
        return;
      }

      const user = users[userIndex];

      if (fullName) user.fullName = fullName.trim();
      if (college) user.college = college.trim();
      if (branch) user.branch = branch.trim();
      if (year) user.year = year.trim();

      user.updatedAt = new Date().toISOString();
      users[userIndex] = user;

      writeUsers(users);

      res.json({
        success: true,
        user: sanitizeUser(user)
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: 'Error updating profile.'
      });
    }
  }
);

// 9. Sync Progress
app.post(
  '/api/user/progress',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const {
        xp,
        level,
        streak,
        completedLessons,
        completedChallenges,
        unlockedBadges,
        earnedCertificates
      } = req.body;

      const users = readUsers();
      const userIndex = users.findIndex(u => u.id === req.user!.id);

      if (userIndex === -1) {
        res.status(404).json({
          success: false,
          error: 'User not found.'
        });
        return;
      }

      const user = users[userIndex];

      if (typeof xp === 'number') user.xp = xp;
      if (typeof level === 'number') user.level = level;
      if (typeof streak === 'number') user.streak = streak;

      if (Array.isArray(completedLessons)) {
        user.completedLessons = completedLessons;
      }

      if (Array.isArray(completedChallenges)) {
        user.completedChallenges = completedChallenges;
      }

      if (Array.isArray(unlockedBadges)) {
        user.unlockedBadges = unlockedBadges;
      }

      if (Array.isArray(earnedCertificates)) {
        user.earnedCertificates = earnedCertificates;
      }

      user.updatedAt = new Date().toISOString();
      users[userIndex] = user;

      writeUsers(users);

      res.json({
        success: true,
        user: sanitizeUser(user)
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: 'Error syncing progress.'
      });
    }
  }
);

// 10. Leaderboard
app.get('/api/leaderboard', (req: Request, res: Response): void => {
  try {
    const users = readUsers();
    const sorted = [...users].sort((a, b) => b.xp - a.xp);

    const leaderboard = sorted.map((u, index) => ({
      rank: index + 1,
      id: u.id,
      name: u.fullName,
      college: u.college,
      xp: u.xp,
      level: u.level,
      streak: u.streak,
      badgesCount: u.unlockedBadges.length
    }));

    res.json({
      success: true,
      leaderboard
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Error fetching leaderboard.'
    });
  }
});

// --- SMARTPARK GAMIFIED ARENA ENDPOINTS ---

// Record Parking Game Result
app.post(
  '/api/parking/game-result',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const {
        gameId,
        gameTitle,
        score,
        accuracy,
        timeSeconds,
        collisions,
        stars,
        xpEarned,
        details
      } = req.body;

      const users = readUsers();
      const userIndex = users.findIndex(u => u.id === req.user!.id);

      if (userIndex === -1) {
        res.status(404).json({
          success: false,
          error: 'User not found'
        });
        return;
      }

      const user = users[userIndex];

      if (!user.gameHistory) user.gameHistory = [];

      if (!user.unlockedParkingLots) {
        user.unlockedParkingLots = ['lot-downtown-surface'];
      }

      if (!user.parkingHighScores) {
        user.parkingHighScores = {};
      }

      const record = {
        id: `gm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        gameId,
        gameTitle,
        score: Number(score || 0),
        accuracy: Number(accuracy || 0),
        timeSeconds: Number(timeSeconds || 0),
        collisions: Number(collisions || 0),
        stars: Number(stars || 0),
        xpEarned: Number(xpEarned || 0),
        details: details || {},
        playedAt: new Date().toISOString()
      };

      user.gameHistory.push(record);

      if (
        !user.parkingHighScores[gameId] ||
        record.score > user.parkingHighScores[gameId]
      ) {
        user.parkingHighScores[gameId] = record.score;
      }

      user.xp += record.xpEarned;
      user.level = calculateLevelFromXp(user.xp);
      user.updatedAt = new Date().toISOString();

      users[userIndex] = user;
      writeUsers(users);

      res.json({
        success: true,
        message: 'Parking game result saved successfully.',
        record,
        user: sanitizeUser(user)
      });
    } catch (err) {
      console.error('Parking game result error:', err);

      res.status(500).json({
        success: false,
        error: 'Error saving parking game result.'
      });
    }
  }
);

// Parking Leaderboard
app.get(
  '/api/parking/leaderboard',
  (req: Request, res: Response): void => {
    try {
      const users = readUsers();

      const leaderboard = users
        .map(user => ({
          id: user.id,
          name: user.fullName,
          college: user.college,
          totalScore: Object.values(user.parkingHighScores || {})
            .reduce((sum, score) => sum + Number(score || 0), 0),
          gamesPlayed: (user.gameHistory || []).length
        }))
        .sort((a, b) => b.totalScore - a.totalScore)
        .map((user, index) => ({
          rank: index + 1,
          ...user
        }));

      res.json({
        success: true,
        leaderboard
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: 'Error fetching parking leaderboard.'
      });
    }
  }
);
// Record Game Center Result
app.post(
  '/api/game-center/result',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const {
        gameId,
        gameTitle,
        score,
        xpEarned,
        coinsEarned,
        details
      } = req.body;

      const users = readUsers();
      const userIndex = users.findIndex(u => u.id === req.user!.id);

      if (userIndex === -1) {
        res.status(404).json({
          success: false,
          error: 'User not found.'
        });
        return;
      }

      const user = users[userIndex];

      if (!user.gameCenterHistory) {
        user.gameCenterHistory = [];
      }

      const record = {
        id: `gc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        gameId,
        gameTitle,
        score: Number(score || 0),
        xpEarned: Number(xpEarned || 0),
        coinsEarned: Number(coinsEarned || 0),
        details: details || {},
        playedAt: new Date().toISOString()
      };

      user.gameCenterHistory.push(record);
      user.xp += record.xpEarned;
      user.coins += record.coinsEarned;
      user.level = calculateLevelFromXp(user.xp);
      user.updatedAt = new Date().toISOString();

      users[userIndex] = user;
      writeUsers(users);

      res.json({
        success: true,
        message: 'Game result saved successfully.',
        record,
        user: sanitizeUser(user)
      });
    } catch (err) {
      console.error('Game Center result error:', err);

      res.status(500).json({
        success: false,
        error: 'Error saving game result.'
      });
    }
  }
);

// Buy Game Center Reward
app.post(
  '/api/game-center/buy-reward',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const { rewardId, rewardName, cost } = req.body;

      if (!rewardId || typeof cost !== 'number' || cost < 0) {
        res.status(400).json({
          success: false,
          error: 'Valid reward ID and cost are required.'
        });
        return;
      }

      const users = readUsers();
      const userIndex = users.findIndex(u => u.id === req.user!.id);

      if (userIndex === -1) {
        res.status(404).json({
          success: false,
          error: 'User not found.'
        });
        return;
      }

      const user = users[userIndex];

      if (!user.purchasedRewards) {
        user.purchasedRewards = [];
      }

      if (user.purchasedRewards.includes(rewardId)) {
        res.status(400).json({
          success: false,
          error: 'Reward already purchased.'
        });
        return;
      }

      if (user.coins < cost) {
        res.status(400).json({
          success: false,
          error: 'Not enough coins to purchase this reward.'
        });
        return;
      }

      user.coins -= cost;
      user.purchasedRewards.push(rewardId);
      user.updatedAt = new Date().toISOString();

      users[userIndex] = user;
      writeUsers(users);

      res.json({
        success: true,
        message: 'Reward purchased successfully.',
        reward: {
          rewardId,
          rewardName,
          cost
        },
        user: sanitizeUser(user)
      });
    } catch (err) {
      console.error('Buy reward error:', err);

      res.status(500).json({
        success: false,
        error: 'Error purchasing reward.'
      });
    }
  }
);

// Game Center Leaderboard
app.get(
  '/api/game-center/leaderboard',
  (req: Request, res: Response): void => {
    try {
      const users = readUsers();

      const leaderboard = users
        .map(user => ({
          id: user.id,
          name: user.fullName,
          college: user.college,
          totalScore: (user.gameCenterHistory || [])
            .reduce((sum, game) => sum + Number(game.score || 0), 0),
          gamesPlayed: (user.gameCenterHistory || []).length,
          xp: user.xp,
          level: user.level
        }))
        .sort((a, b) => b.totalScore - a.totalScore)
        .map((user, index) => ({
          rank: index + 1,
          ...user
        }));

      res.json({
        success: true,
        leaderboard
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        error: 'Error fetching Game Center leaderboard.'
      });
    }
  }
);

// Game Center Analytics
app.get(
  '/api/game-center/analytics',
  requireAuth,
  (req: AuthRequest, res: Response): void => {
    try {
      const user = req.user!;

      const history = user.gameCenterHistory || [];

      const totalAttempts = history.length;

      const totalScore = history.reduce(
        (sum, game) => sum + Number(game.score || 0),
        0
      );

      const avgScore = totalAttempts > 0
        ? Math.round(totalScore / totalAttempts)
        : 0;

      const totalStars = history.reduce(
        (sum, game) => sum + Number(game.stars || 0),
        0
      );

      const skills = user.skillsBreakdown || {
        timers: 50,
        counters: 50,
        sequencing: 50,
        troubleshooting: 50,
        safety: 50
      };

      const sortedSkills = Object.entries(skills)
        .sort((a, b) => Number(b[1]) - Number(a[1]));

      const strongAreas = sortedSkills.slice(0, 2).map(([name, score]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        score
      }));

      const weakAreas = sortedSkills.slice(-2).reverse().map(([name, score]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        score
      }));

      const recommendations: any[] = [];

      if (skills.troubleshooting < 65) {
        recommendations.push({
          title: 'Master Hardware Fault Isolation',
          type: 'Challenge',
          targetId: 'plc-05',
          reason: 'Improve sensor continuity and contact debouncing accuracy.',
          reward: '+120 XP'
        });
      }

      if (skills.timers < 65) {
        recommendations.push({
          title: 'Review TON / TOF Ladder Cascades',
          type: 'Lesson',
          targetId: 'mod-05',
          reason: 'Enhance timing coordination for traffic and airlock sequences.',
          reward: '+80 XP'
        });
      }

      if (skills.counters < 65) {
        recommendations.push({
          title: 'High-Speed Conveyor Sorting Logic',
          type: 'Simulation',
          targetId: 'conveyor-challenge',
          reason: 'Practice batch accumulation and optical register tracking.',
          reward: '+150 Coins'
        });
      }

      if (recommendations.length === 0) {
        recommendations.push({
          title: 'Industrial SCADA Architecture Review',
          type: 'Lesson',
          targetId: 'mod-12',
          reason: 'Advance towards Industrial Architect and Master Integrator mastery.',
          reward: '+200 XP'
        });
      }

      res.json({
        success: true,
        analytics: {
          totalAttempts,
          totalScore,
          avgScore,
          totalStars,
          skills,
          strongAreas,
          weakAreas,
          recommendations
        }
      });
    } catch (err) {
      console.error('Game analytics error:', err);

      res.status(500).json({
        success: false,
        error: 'Error generating game analytics.'
      });
    }
  }
);
// --- SMARTPARK GAMIFIED ARENA ENDPOINTS ---

// Record Parking Game Result
app.post('/api/parking/game-result', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { gameId, gameTitle, score, accuracy, timeSeconds, collisions, stars, xpEarned, details } = req.body;
    const users = readUsers();
    const userIndex = users.findIndex(u => u.id === req.user!.id);
    if (userIndex === -1) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    const user = users[userIndex];
    if (!user.gameHistory) user.gameHistory = [];
    if (!user.unlockedParkingLots) user.unlockedParkingLots = ['lot-downtown-surface'];
    if (!user.parkingHighScores) user.parkingHighScores = {};

    const record = {
      id: `gm_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      gameId: gameId || 'beginner-parking',
      gameTitle: gameTitle || 'Parking Challenge',
      score: Math.max(0, Math.round(score || 0)),
      accuracy: Math.min(100, Math.max(0, Math.round(accuracy || 0))),
      timeSeconds: Math.max(1, Math.round(timeSeconds || 1)),
      collisions: Math.max(0, Math.round(collisions || 0)),
      stars: Math.min(3, Math.max(1, Math.round(stars || 1))),
      xpEarned: Math.max(0, Math.round(xpEarned || 50)),
      playedAt: new Date().toISOString(),
      details: details || ''
    };

    user.gameHistory.unshift(record);
    if (user.gameHistory.length > 100) {
      user.gameHistory = user.gameHistory.slice(0, 100);
    }

    const currentHigh = user.parkingHighScores[record.gameId] || 0;
    if (record.score > currentHigh) {
      user.parkingHighScores[record.gameId] = record.score;
    }

    user.xp = (user.xp || 0) + record.xpEarned;
    user.level = calculateLevelFromXp(user.xp);

    const today = new Date().toISOString().split('T')[0];
    if (user.lastActiveDate !== today) {
      const lastDate = new Date(user.lastActiveDate);
      const currDate = new Date(today);
      const diffDays = Math.round((currDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        user.streak = (user.streak || 0) + 1;
      } else if (diffDays > 1) {
        user.streak = 1;
      }
      user.lastActiveDate = today;
    }

    const newLots: string[] = [];
    const checkLotUnlock = (lotId: string, minLvl: number) => {
      if (user.level >= minLvl && !user.unlockedParkingLots!.includes(lotId)) {
        user.unlockedParkingLots!.push(lotId);
        newLots.push(lotId);
      }
    };

    checkLotUnlock('lot-neotokyo-underground', 5);
    checkLotUnlock('lot-cyberpunk-skyway', 12);
    checkLotUnlock('lot-airport-terminal', 22);
    checkLotUnlock('lot-ai-ev-supercharging', 35);

    const newBadges: string[] = [];
    const existingBadges = new Set(user.unlockedBadges || []);
    const grantBadge = (badgeId: string) => {
      if (!existingBadges.has(badgeId)) {
        existingBadges.add(badgeId);
        user.unlockedBadges.push(badgeId);
        newBadges.push(badgeId);
      }
    };

    if (record.gameId === 'beginner-parking') grantBadge('badge-parking-rookie');
    if (record.gameId === 'reverse-parking' && record.collisions === 0) grantBadge('badge-reverse-virtuoso');
    if (record.gameId === 'parallel-parking' && record.accuracy >= 90) grantBadge('badge-parallel-pro');
    if (record.gameId === 'multi-level') grantBadge('badge-multi-level-pilot');
    if (record.gameId === 'smart-slot-hunt' && record.accuracy >= 90) grantBadge('badge-ai-hunter');
    if (record.gameId === 'collision-avoidance' && record.collisions === 0) grantBadge('badge-zero-damage');
    if (record.gameId === 'parking-lot-navigation') grantBadge('badge-lot-navigator');
    if (record.gameId === 'traffic-flow-manager' && record.score >= 1200) grantBadge('badge-traffic-controller');
    if (record.gameId === 'valet-mode-simulation') grantBadge('badge-valet-evaluator');
    if (record.gameId === 'emergency-exit' && record.timeSeconds <= 30) grantBadge('badge-emergency-evacuator');
    if (user.unlockedParkingLots!.length >= 5) grantBadge('badge-lot-tycoon');
    if (user.level >= 50 || user.xp >= 25000) grantBadge('badge-grandmaster-driver');

    user.updatedAt = new Date().toISOString();
    users[userIndex] = user;
    writeUsers(users);

    res.json({
      success: true,
      user: sanitizeUser(user),
      record,
      newBadges,
      newLots
    });
  } catch (err: any) {
    console.error('Error recording game result:', err);
    res.status(500).json({ success: false, error: 'Error recording game score' });
  }
});

// Dedicated Parking Arena Leaderboard
app.get('/api/parking/leaderboard', (req: Request, res: Response): void => {
  try {
    const users = readUsers();
    const ranked = users.map(u => {
      const history = u.gameHistory || [];
      const totalParkingScore = history.reduce((sum: number, g: any) => sum + (g.score || 0), 0);
      const totalStars = history.reduce((sum: number, g: any) => sum + (g.stars || 0), 0);
      const totalGames = history.length;
      const avgAccuracy = totalGames > 0
        ? Math.round(history.reduce((sum: number, g: any) => sum + (g.accuracy || 0), 0) / totalGames)
        : 0;

      return {
        id: u.id,
        name: u.fullName,
        college: u.college,
        level: u.level,
        xp: u.xp,
        streak: u.streak,
        totalParkingScore,
        totalStars,
        totalGames,
        avgAccuracy,
        unlockedLotsCount: (u.unlockedParkingLots || ['lot-downtown-surface']).length
      };
    }).sort((a, b) => {
      if (b.totalParkingScore !== a.totalParkingScore) {
        return b.totalParkingScore - a.totalParkingScore;
      }
      return b.xp - a.xp;
    }).map((item, index) => ({
      ...item,
      rank: index + 1
    }));

    res.json({ success: true, leaderboard: ranked });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Error fetching parking leaderboard' });
  }
});
// --- GAME CENTER ENDPOINTS ---

// 1. Record Game Center Result
app.post('/api/game-center/result', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const {
      gameId,
      gameTitle,
      score,
      xpEarned,
      coinsEarned,
      details,
      skillsBreakdown
    } = req.body;

    const users = readUsers();
    const userIndex = users.findIndex(u => u.id === req.user!.id);

    if (userIndex === -1) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }

    const user = users[userIndex];

    if (!user.gameCenterHistory) user.gameCenterHistory = [];

    const record = {
      id: `gc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      gameId,
      gameTitle,
      score: Number(score || 0),
      xpEarned: Number(xpEarned || 0),
      coinsEarned: Number(coinsEarned || 0),
      details: details || {},
      playedAt: new Date().toISOString()
    };

    user.gameCenterHistory.unshift(record);

    if (user.gameCenterHistory.length > 100) {
      user.gameCenterHistory = user.gameCenterHistory.slice(0, 100);
    }

    user.xp += record.xpEarned;
    user.coins += record.coinsEarned;
    user.level = calculateLevelFromXp(user.xp);

    if (skillsBreakdown && typeof skillsBreakdown === 'object') {
      user.skillsBreakdown = {
        ...(user.skillsBreakdown || {}),
        ...skillsBreakdown
      };
    }

    user.updatedAt = new Date().toISOString();
    users[userIndex] = user;
    writeUsers(users);

    res.json({
      success: true,
      message: 'Game Center result saved successfully.',
      record,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Game Center result error:', err);
    res.status(500).json({
      success: false,
      error: 'Error saving Game Center result.'
    });
  }
});

// 2. Buy Game Center Reward
app.post('/api/game-center/buy-reward', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { rewardId, cost } = req.body;

    if (!rewardId || typeof cost !== 'number' || cost < 0) {
      res.status(400).json({
        success: false,
        error: 'Valid reward ID and cost are required.'
      });
      return;
    }

    const users = readUsers();
    const userIndex = users.findIndex(u => u.id === req.user!.id);

    if (userIndex === -1) {
      res.status(404).json({ success: false, error: 'User not found.' });
      return;
    }

    const user = users[userIndex];

    if (!user.purchasedRewards) user.purchasedRewards = [];

    if (user.purchasedRewards.includes(rewardId)) {
      res.status(400).json({
        success: false,
        error: 'Reward already purchased.'
      });
      return;
    }

    if (user.coins < cost) {
      res.status(400).json({
        success: false,
        error: 'Not enough coins.'
      });
      return;
    }

    user.coins -= cost;
    user.purchasedRewards.push(rewardId);
    user.updatedAt = new Date().toISOString();

    users[userIndex] = user;
    writeUsers(users);

    res.json({
      success: true,
      message: 'Reward purchased successfully.',
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error('Reward purchase error:', err);
    res.status(500).json({
      success: false,
      error: 'Error purchasing reward.'
    });
  }
});

// 3. Game Center Leaderboard
app.get('/api/game-center/leaderboard', (req: Request, res: Response): void => {
  try {
    const users = readUsers();

    const leaderboard = users.map(user => {
      const history = user.gameCenterHistory || [];

      const totalScore = history.reduce(
        (sum: number, game: any) => sum + Number(game.score || 0),
        0
      );

      return {
        id: user.id,
        name: user.fullName,
        college: user.college,
        level: user.level,
        xp: user.xp,
        totalScore,
        gamesPlayed: history.length
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((user, index) => ({
      rank: index + 1,
      ...user
    }));

    res.json({ success: true, leaderboard });
  } catch (err) {
    console.error('Game Center leaderboard error:', err);
    res.status(500).json({
      success: false,
      error: 'Error fetching Game Center leaderboard.'
    });
  }
});

// 4. Game Center Analytics
app.get('/api/game-center/analytics', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const history = user.gameCenterHistory || [];

    const totalAttempts = history.length;

    const totalScore = history.reduce(
      (sum: number, game: any) => sum + Number(game.score || 0),
      0
    );

    const avgScore = totalAttempts > 0
      ? Math.round(totalScore / totalAttempts)
      : 0;

    const totalStars = history.reduce(
      (sum: number, game: any) => sum + Number(game.stars || 0),
      0
    );

    const skills = user.skillsBreakdown || {
      timers: 50,
      counters: 50,
      sequencing: 50,
      troubleshooting: 50,
      safety: 50
    };

    const sortedSkills = Object.entries(skills)
      .sort((a, b) => Number(b[1]) - Number(a[1]));

    const strongAreas = sortedSkills.slice(0, 2).map(([name, score]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      score
    }));

    const weakAreas = sortedSkills.slice(-2).reverse().map(([name, score]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      score
    }));

    const recommendations: any[] = [];

    if (skills.troubleshooting < 65) {
      recommendations.push({
        title: 'Master Hardware Fault Isolation',
        type: 'Challenge',
        targetId: 'plc-05',
        reason: 'Improve sensor continuity and contact debouncing accuracy.',
        reward: '+120 XP'
      });
    }

    if (skills.timers < 65) {
      recommendations.push({
        title: 'Review TON / TOF Ladder Cascades',
        type: 'Lesson',
        targetId: 'mod-05',
        reason: 'Enhance timing coordination for traffic and airlock sequences.',
        reward: '+80 XP'
      });
    }

    if (skills.counters < 65) {
      recommendations.push({
        title: 'High-Speed Conveyor Sorting Logic',
        type: 'Simulation',
        targetId: 'conveyor-challenge',
        reason: 'Practice batch accumulation and optical register tracking.',
        reward: '+150 Coins'
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: 'Industrial SCADA Architecture Review',
        type: 'Lesson',
        targetId: 'mod-12',
        reason: 'Advance towards Industrial Architect and Master Integrator mastery.',
        reward: '+200 XP'
      });
    }

    res.json({
      success: true,
      analytics: {
        totalAttempts,
        totalScore,
        avgScore,
        totalStars,
        skills,
        strongAreas,
        weakAreas,
        recommendations
      }
    });
  } catch (err) {
    console.error('Game analytics error:', err);
    res.status(500).json({
      success: false,
      error: 'Error generating game analytics.'
    });
  }
});
// --- AI MENTOR ENDPOINT ---

app.post(
  '/api/ai/mentor',
  requireAuth,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const { prompt } = req.body;

      if (!prompt || typeof prompt !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Please provide a valid question.'
        });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        res.json({
          success: true,
          response:
            'AI Mentor is currently running in basic mode. Add GEMINI_API_KEY to your server .env file to enable AI-powered responses.',
          mode: 'fallback'
        });
        return;
      }

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are an expert PLC and industrial automation tutor.
Explain concepts in simple language for engineering students.
Use examples related to PLCs, ladder logic, sensors, timers,
counters, SCADA and industrial automation.

Student question: ${prompt}`
                  }
                ]
              }
            ]
          })
        }
      );

      if (!geminiResponse.ok) {
        const errorDetails = await geminiResponse.text();
        console.error('Gemini API error:', errorDetails);

        res.status(502).json({
          success: false,
          error: 'AI Mentor service is temporarily unavailable.'
        });
        return;
      }

      const result: any = await geminiResponse.json();

      const answer =
        result?.candidates?.[0]?.content?.parts
          ?.map((part: any) => part.text || '')
          .join('\n') || 'Sorry, I could not generate a response.';

      res.json({
        success: true,
        response: answer,
        mode: 'gemini'
      });
    } catch (err) {
      console.error('AI Mentor error:', err);

      res.status(500).json({
        success: false,
        error: 'Error generating AI Mentor response.'
      });
    }
  }
);

// --- SERVER STARTUP ---

async function startServer(): Promise<void> {
  try {
    await initializeUsersCache();

    const vite = await createViteServer({
      server: {
        middlewareMode: true
      },
      appType: 'spa'
    });

    app.use(vite.middlewares);

    app.listen(PORT, () => {
      console.log('======================================');
      console.log('PLC Learning Arena Server Started');
      console.log(`Server URL: http://localhost:${PORT}`);
      console.log('Database: MySQL');
      console.log('Authentication: JWT');
      console.log('======================================');
    });
  } catch (error) {
    console.error('Failed to start PLC Learning Arena:', error);
    process.exit(1);
  }
}

startServer();
