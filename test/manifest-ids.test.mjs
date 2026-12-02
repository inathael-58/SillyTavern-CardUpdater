// node --test test/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.jQuery = () => {};
await import('../index.js');
const { cardManifest, incomingScripts, incomingRegex, mergeScriptTrees } = globalThis.CardUpdater;

const script = (id, content) => ({ type: 'script', enabled: true, name: 'engine', id, content, info: '', button: { enabled: false, buttons: [] }, data: {} });
const cardData = (manifest, scripts, regex = []) => ({
    extensions: { tavern_helper: { scripts, variables: {} }, regex_scripts: regex, card_updater: { bot_id: 'bot', version: '1.4.1', ...manifest } },
});

test('manifest written with `scripts` / `regex` (older template) still updates the engine', () => {
    // The shape Genius Tournament v1.4.1 ships with.
    const nd = cardData({ scripts: ['eng'], regex: ['rx'] }, [script('eng', 'v1.4')], [{ id: 'rx', scriptName: 'tag' }]);
    const m = cardManifest(nd);
    assert.deepEqual(m.scripts, ['eng']);
    assert.deepEqual(m.regex, ['rx']);
    assert.deepEqual(incomingScripts(nd, m).map(s => s.content), ['v1.4']);
    assert.deepEqual(incomingRegex(nd, m).map(s => s.id), ['rx']);
    const merged = mergeScriptTrees([script('eng', 'v1.2'), script('mine', 'player')], incomingScripts(nd, m), false);
    assert.deepEqual(merged.updated, ['engine']);
    assert.deepEqual(merged.trees.map(s => s.content), ['v1.4', 'player']);
});

test('the documented keys keep working, and only the listed scripts are taken', () => {
    const nd = cardData({ tavern_helper_scripts: ['a'] }, [script('a', 'A'), script('b', 'B')]);
    assert.deepEqual(incomingScripts(nd, cardManifest(nd)).map(s => s.id), ['a']);
});

test('no list in the manifest → all of the card\'s scripts', () => {
    const nd = cardData({}, [script('a', 'A'), script('b', 'B')]);
    const m = cardManifest(nd);
    assert.equal(m.scripts, null);
    assert.deepEqual(incomingScripts(nd, m).map(s => s.id), ['a', 'b']);
});

test('a list that names none of the card\'s scripts (stale ids) → all of them, not none', () => {
    const nd = cardData({ tavern_helper_scripts: ['gone'] }, [script('a', 'A')]);
    assert.deepEqual(incomingScripts(nd, cardManifest(nd)).map(s => s.id), ['a']);
});
