/**
 * readDefaultConfig 单元测试 —— 钉住「默认值只有一个来源」：只读包内默认文件，
 * 不叠加用户层、不受用户改动影响；默认文件缺失或解析失败必须抛错而不是返回半成品。
 *
 * 跑法：node --experimental-strip-types --test src/host/config/read.test.ts
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isDesktopVisible, isWebVisible } from '../../shared/config.ts';
import { MEME_LABELS } from '../../shared/menu/labels.ts';
import { limitPool, readMemePool } from '../memes.ts';
import type { ConfigPaths } from './constants.ts';
import { readAllConfig, readDefaultConfig } from './read.ts';

/** 最小内置默认：physics 用来对比「默认 vs 用户层」，其余字段只满足成品读取的最低形状。 */
const BASE = {
  pets: [
    {
      id: 'main',
      name: '主宠',
      size: 462,
      balanceEnabled: false,
      whisperEnabled: false,
      workStatusEnabled: false,
      fixedEnabled: false,
      display: 'web',
      position: { corner: 'bottom-right', marginX: 40, marginY: 40 },
    },
  ],
  physics: {
    gravity: 1400,
    restitution: 0.78,
    groundFriction: 2.5,
    ceilingBounce: true,
    throwPower: 1,
    petCollision: false,
  },
};

/** 在临时目录里造一套配置路径；回调结束后无论成败都删掉。 */
function withPaths(seed: (paths: ConfigPaths) => void): void {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-pet-read-default-'));
  const paths: ConfigPaths = {
    defaultFile: join(dir, 'default.jsonc'),
    userFile: join(dir, 'main-config.jsonc'),
    petDir: join(dir, 'pet'), // 不存在 = 无文件宠物
  };
  try {
    seed(paths);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('readDefaultConfig', () => {
  test('the bundled pet starts in Harness only, with all twenty English stickers enabled', () => {
    withPaths((paths) => {
      paths.defaultFile = fileURLToPath(new URL('../../../assets/config.jsonc', import.meta.url));

      for (const config of [readDefaultConfig(paths), readAllConfig(paths).main]) {
        const pets = config.pets;
        assert.ok(Array.isArray(pets));
        assert.equal(pets.length, 1);
        assert.equal(pets[0].display, 'web');
        assert.equal(isWebVisible(pets[0].display), true);
        assert.equal(isDesktopVisible(pets[0].display), false);
        assert.equal(config.whisperImageEnabled, true);
        assert.equal(config.chatImageEnabled, true);
        const pool = readMemePool(config.memes, [join(dirname(paths.defaultFile), 'memes')]);
        const stickerIds = [...MEME_LABELS.keys()];
        assert.equal(stickerIds.length, 20);
        assert.deepEqual(Object.keys(config.memes as object), stickerIds);
        assert.deepEqual(
          pool.map(({ name }) => name),
          stickerIds,
        );
        assert.deepEqual(limitPool(pool, Number(config.chatImageLimit)), pool);
      }

      writeFileSync(
        paths.userFile,
        JSON.stringify({
          pets: [{ id: 'main', name: 'DeepSeek-chan', display: 'both' }],
          whisperImageEnabled: false,
          chatImageEnabled: false,
        }),
      );
      const configured = readAllConfig(paths).main;
      assert.ok(Array.isArray(configured.pets));
      assert.equal(configured.pets[0].display, 'both');
      assert.equal(configured.whisperImageEnabled, false);
      assert.equal(configured.chatImageEnabled, false);
    });
  });

  test('返回包内默认：用户层改过的字段不影响它，成品配置才叠用户层', () => {
    withPaths((paths) => {
      writeFileSync(paths.defaultFile, JSON.stringify(BASE));
      writeFileSync(paths.userFile, JSON.stringify({ physics: { ...BASE.physics, gravity: 200 } }));
      const defaults = readDefaultConfig(paths);
      assert.equal((defaults.physics as { gravity: number }).gravity, 1400, '默认值不应被用户层覆盖');
      const merged = readAllConfig(paths);
      assert.equal((merged.main.physics as { gravity: number }).gravity, 200, '成品配置应叠加用户层');
    });
  });

  test('不叠用户层：用户层独有的顶层键不出现在默认结果里', () => {
    withPaths((paths) => {
      writeFileSync(paths.defaultFile, JSON.stringify(BASE));
      writeFileSync(paths.userFile, JSON.stringify({ eventsRefreshSec: { whisper: 600 } }));
      assert.equal('eventsRefreshSec' in readDefaultConfig(paths), false, '默认结果只来自包内文件');
    });
  });

  test('内置默认缺失 → 抛错，不返回半成品', () => {
    withPaths((paths) => {
      assert.throws(() => readDefaultConfig(paths), /bundled default configuration is missing/);
    });
  });
});
