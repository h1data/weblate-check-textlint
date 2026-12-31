import { test, expect } from '@playwright/test';

test('test textlint check in Weblate', async ({ page }) => {

  // goto Weblate page and sign in
  await page.goto('http://localhost:8080/');
  await page.getByRole('link', { name: 'サインイン' }).click();
  await page.getByRole('textbox', { name: 'ユーザー名もしくはメールアドレス' }).fill('admin');
  await page.getByRole('textbox', { name: 'パスワード' }).fill('thisistestadminpassworddonotusethis');  // TODO use secret
  await page.getByRole('button', { name: 'サインイン' }).click();

  // create a project
  const projectName = `Test Project ${Math.ceil(Math.random() * 99999999 )}`
  await page.getByRole('link').filter({ hasText: '追加' }).click();
  await page.getByRole('link', { name: '新しい翻訳プロジェクトの追加' }).click();
  await page.getByRole('textbox', { name: 'プロジェクト名' }).fill(projectName);
  await page.getByRole('textbox', { name: 'プロジェクトの Web サイト' }).fill('https://github.com/h1data/weblate-check-textlint');
  await page.getByRole('button', { name: '保存' }).click();
  await page.getByRole('link', { name: '監視していません' }).click();
  await page.getByRole('link', { name: `${projectName} プロジェクトを監視` }).click();
  
  // create a component
  await page.getByRole('tab', { name: 'コンポーネント' }).click();
  await page.getByRole('link', { name: '新しい翻訳コンポーネントの追加' }).click();
  await page.getByRole('tab', { name: 'ゼロから始める' }).click();
  await page.getByRole('textbox', { name: 'コンポーネント名' }).fill('Test Component');
  await page.getByRole('button', { name: '続行' }).click();

  // set the translation check flag
  await page.getByRole('link', { name: '操作' }).click();
  await page.getByRole('tablist').getByRole('link', { name: '設定' }).click();
  await page.getByRole('tab', { name: '翻訳' }).click();
  await page.getByRole('combobox', { name: '翻訳フラグ' }).fill('check-textlint');
  await page.getByRole('option', { name: 'check-textlint textlintチェック違反', exact: true }).click();
  await page.locator('#tomselect-3').selectOption('check-textlint');
  await page.getByRole('button', { name: '保存' }).click();

  // add a test string
  await page.getByRole('link', { name: 'Test Component' }).click();
  await page.getByRole('link', { name: '英語' }).click();
  await page.getByRole('link', { name: '新しい原文の追加' }).click();
  await page.getByRole('textbox', { name: '翻訳キー 翻訳キー' }).fill('key');
  await page.getByRole('textbox', { name: '英語 英語, 単数形 (1)' }).fill('You can set translation strings.');
  await page.locator('#new-singular').getByRole('button', { name: '追加' }).click();

  // set a test translation
  await page.getByRole('link', { name: 'Test Component' }).click();
  await page.getByRole('link', { name: '新しい翻訳を開始する' }).click();
  await page.getByRole('combobox', { name: '言語' }).click();
  await page.getByRole('combobox', { name: '言語' }).fill('ja');
  await page.getByRole('listbox', { name: '言語' }).getByRole('option', { name: '日本語 (ja)' }).click();
  await page.locator('#id_lang').selectOption('ja');
  await page.getByRole('combobox', { name: '言語' }).press('Escape');
  await page.getByRole('button', { name: '新しい翻訳を開始する' }).click();
  await page.getByRole('link', { name: 'すべての文字列' }).click();
  await page.getByRole('textbox', { name: '日本語' }).fill('翻訳文を設定することができます。');
  await page.getByRole('button', { name: '保存のみ' }).click();

  // assert check result and take a screenshot
  await expect(page.locator('body')).toContainText('textlintチェック違反');
  await expect(page.locator('body')).toContainText('することができます');
  await page.screenshot({ path: 'test-results/screenshot.png' });
});
