# Skill Market Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有“智能体市场”原型中新增一个高仿参考图的“技能市场”页面，并在当前标签内实现“智能体市场 / 技能市场”双向切换，且不影响原有“技能管理”页面。

**Architecture:** 继续沿用当前单文件原型架构，只修改 `智能平台与YonClaw融合新原型V260521.html`。通过新增 `skillMarketPage` 视图、`skill-market-*` 样式作用域和一套独立的筛选/状态脚本实现功能；同时在 `showPage()` 中扩展页面显隐状态，让“技能市场”与“技能管理”彻底分离。

**Tech Stack:** 单文件 HTML、CSS、原生 JavaScript、本地静态数据、PowerShell 验证命令

---

### Task 1: 扩展页面切换骨架与标题入口

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: 写出将失败的结构断言**

```powershell
rg -n "agentMarketSwitchLink|skillMarketPage|showSkillMarketPage|skillMarketSwitchLink" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

预期：`rg` 找不到任何一个新增标识，证明页面切换入口和新页面还不存在。

- [ ] **Step 2: 运行断言并确认失败**

Run:

```powershell
rg -n "agentMarketSwitchLink|skillMarketPage|showSkillMarketPage|skillMarketSwitchLink" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 退出码非 `0`，输出为空。

- [ ] **Step 3: 先补最小切换骨架**

在智能体市场标题区加入切换入口，并新增技能市场页面容器和反向入口：

```html
<div class="agent-market-title-row">
  <h1>智能体市场</h1>
  <button class="market-switch-link" id="agentMarketSwitchLink" type="button">切换至技能市场</button>
</div>
```

```html
<section class="skill-market-page" id="skillMarketPage">
  <aside class="skill-side-rail">...</aside>
  <div class="tab-strip">
    <div class="home-tab">⌂ 首页</div>
    <div class="work-tab">快捷应用</div>
    <div class="work-tab">我的单据</div>
    <div class="work-tab" id="skillMarketOpenDialogLog">对话运营标注</div>
    <div class="work-tab active">智能体市场 <span>×</span></div>
  </div>
  <div class="skill-market-content">
    <div class="skill-market-hero">
      <div class="skill-market-hero-copy">
        <div class="skill-market-title-row">
          <h1>技能市场</h1>
          <button class="market-switch-link" id="skillMarketSwitchLink" type="button">切换至智能体市场</button>
        </div>
        <p>丰富的技能能力，开箱即用，快速集成到智能体，提升业务效率</p>
      </div>
    </div>
  </div>
</section>
```

并在脚本中扩展 `showPage()`、新增 `showSkillMarketPage()`：

```javascript
function showPage(page) {
  listPage.classList.remove("active");
  traditionalPage.classList.remove("active");
  createPage.classList.remove("active");
  configPage.classList.remove("active");
  agentMarketPage?.classList.remove("active");
  skillMarketPage?.classList.remove("active");
  skillCenterPage.classList.remove("active");
  dialogLogPage?.classList.remove("active");
  // ...
  if (page === "agentMarket") agentMarketPage?.classList.add("active");
  if (page === "skillMarket") skillMarketPage?.classList.add("active");
  if (page === "skill") skillCenterPage.classList.add("active");
}

function showSkillMarketPage() {
  showPage("skillMarket");
}
```

- [ ] **Step 4: 重新运行结构断言并确认新增成功**

Run:

```powershell
rg -n "agentMarketSwitchLink|skillMarketPage|showSkillMarketPage|skillMarketSwitchLink" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 能命中新增的标题切换入口、`skillMarketPage` 容器和 `showSkillMarketPage()` 方法。

- [ ] **Step 5: 记录阶段提交点**

```bash
git add "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
git commit -m "feat: add skill market page shell and switch hooks"
```

如果目录不是 git 仓库，则跳过 commit，并在执行记录中注明原因。

### Task 2: 补齐技能市场页面 HTML 结构

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: 写出将失败的结构断言**

```powershell
rg -n "skillMarketGrid|skillMarketCategoryList|skillMarketSearchInput|data-skill-market-card" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

预期：新增的技能市场筛选区、分类列表和卡片网格还不存在。

- [ ] **Step 2: 运行断言并确认失败**

Run:

```powershell
rg -n "skillMarketGrid|skillMarketCategoryList|skillMarketSearchInput|data-skill-market-card" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 退出码非 `0`，输出为空。

- [ ] **Step 3: 写入技能市场完整静态骨架**

在 `skillMarketPage` 内补齐 Hero 统计卡、筛选栏、左侧分类栏、右侧卡片和分页：

```html
<div class="skill-market-stats">
  <article class="skill-market-stat">
    <div class="skill-market-stat-label"><i>⌘</i><span>全部技能</span></div>
    <strong id="skillMarketTotalCount">256</strong>
  </article>
  <article class="skill-market-stat">
    <div class="skill-market-stat-label"><i>▣</i><span>已上架</span></div>
    <strong id="skillMarketUpCount">132</strong>
  </article>
  <article class="skill-market-stat">
    <div class="skill-market-stat-label"><i>◌</i><span>待上架</span></div>
    <strong id="skillMarketWaitCount">98</strong>
  </article>
  <article class="skill-market-stat">
    <div class="skill-market-stat-label"><i>□</i><span>已下架</span></div>
    <strong id="skillMarketDownCount">26</strong>
  </article>
  <article class="skill-market-stat">
    <div class="skill-market-stat-label"><i>◎</i><span>今日新增</span></div>
    <strong id="skillMarketTodayCount">6</strong>
  </article>
</div>
```

```html
<div class="skill-market-toolbar">
  <label class="skill-market-search">
    <input id="skillMarketSearchInput" type="search" placeholder="搜索技能名称、描述、标签" />
    <span>⌕</span>
  </label>
  <label class="skill-market-select"><select id="skillMarketProductFilter"><option value="all">全部产品线</option><option value="bip">BIP旗舰版</option><option value="yon">YonSuite</option></select></label>
  <label class="skill-market-select"><select id="skillMarketStatusFilter"><option value="all">全部状态</option><option value="up">已上架</option><option value="wait">待上架</option><option value="down">已下架</option></select></label>
  <label class="skill-market-select"><select id="skillMarketCategoryFilter"><option value="all">全部分类</option><option value="图像处理">图像处理</option><option value="文档处理">文档处理</option><option value="搜索查询">搜索查询</option><option value="通信服务">通信服务</option><option value="AI能力">AI能力</option><option value="业务应用">业务应用</option><option value="工具组件">工具组件</option></select></label>
  <label class="skill-market-select"><select id="skillMarketSourceFilter"><option value="all">全部来源</option><option value="builtin">平台内置</option><option value="tenant">企业自定义</option></select></label>
  <label class="skill-market-select"><select id="skillMarketSortFilter"><option value="default">默认排序</option><option value="usage">使用量优先</option><option value="rating">评分优先</option><option value="newest">最新上新</option></select></label>
</div>
```

```html
<aside class="skill-market-category-panel">
  <div class="skill-market-category-title">业务分类</div>
  <div class="skill-market-category-list" id="skillMarketCategoryList">
    <button class="skill-market-category-item active" type="button" data-skill-market-category-filter="all"><span>全部分类</span><b>256</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="数据处理"><span>数据处理</span><b>58</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="文档处理"><span>文档处理</span><b>42</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="图像处理"><span>图像处理</span><b>23</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="搜索查询"><span>搜索查询</span><b>31</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="通信服务"><span>通信服务</span><b>18</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="AI能力"><span>AI能力</span><b>46</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="业务应用"><span>业务应用</span><b>22</b></button>
    <button class="skill-market-category-item" type="button" data-skill-market-category-filter="工具组件"><span>工具组件</span><b>16</b></button>
  </div>
</aside>
```

```html
<div class="skill-market-grid" id="skillMarketGrid">
  <article class="skill-market-card" data-skill-market-card data-name="image-diff" data-desc="用于对比本地文件数据的差异，生成差异报告和可视化结果。" data-category="图像处理" data-status="up" data-source="builtin" data-product="bip" data-usage="1200" data-rating="4.8" data-newest="20260528">
    <div class="skill-market-card-top">
      <div class="skill-market-icon violet">▣</div>
      <div class="skill-market-card-main">
        <div class="skill-market-card-title-row">
          <h3>image-diff</h3>
          <span class="skill-market-status up" data-skill-market-status>已上架</span>
        </div>
        <span class="skill-market-tag">图像处理</span>
      </div>
    </div>
    <p>用于对比本地文件数据的差异，生成差异报告和可视化结果。</p>
    <div class="skill-market-meta"><span>⌑ BIP旗舰版（包含YS）</span><span>◔ 1.2k 使用</span><span>☆ 4.8 评分</span></div>
    <div class="skill-market-actions"><button type="button" data-skill-market-action="detail">详情</button><button type="button" class="primary-down" data-skill-market-action="toggle-status">下架</button></div>
  </article>
</div>
```

- [ ] **Step 4: 重新运行结构断言并确认 HTML 已就位**

Run:

```powershell
rg -n "skillMarketGrid|skillMarketCategoryList|skillMarketSearchInput|data-skill-market-card" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 输出包含搜索框、分类列表、卡片网格和技能卡数据属性。

- [ ] **Step 5: 记录阶段提交点**

```bash
git add "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
git commit -m "feat: add skill market page structure"
```

如果目录不是 git 仓库，则跳过 commit，并在执行记录中注明原因。

### Task 3: 添加技能市场样式并高仿参考图布局

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: 写出将失败的样式断言**

```powershell
rg -n "\\.skill-market-page|\\.skill-market-hero|\\.skill-market-grid|\\.market-switch-link" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

预期：新样式类不存在或不完整。

- [ ] **Step 2: 运行断言并确认失败**

Run:

```powershell
rg -n "\\.skill-market-page|\\.skill-market-hero|\\.skill-market-grid|\\.market-switch-link" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 至少部分类名缺失。

- [ ] **Step 3: 写入最小完整样式**

补齐切换链接、页面布局、Hero、侧栏、卡片和分页样式：

```css
.market-switch-link {
  border:0;
  background:transparent;
  color:#ff5a5a;
  font-size:15px;
  font-weight:500;
  cursor:pointer;
  padding:0;
}

.agent-market-title-row,
.skill-market-title-row {
  display:flex;
  align-items:flex-end;
  gap:18px;
  flex-wrap:wrap;
}

.skill-market-page {
  height:calc(100vh - 49px);
  display:none;
  overflow:hidden;
  background:#dfeafb;
  position:relative;
  padding:0 48px 8px 66px;
}

.skill-market-page.active {
  display:grid;
  grid-template-rows:39px minmax(0,1fr);
}

.skill-market-content {
  overflow:auto;
  padding:12px 14px 16px;
  background:
    radial-gradient(circle at 14% 0%, rgba(246,241,255,.96) 0, rgba(246,241,255,0) 24%),
    linear-gradient(180deg,#f6f8ff 0%, #f8fbff 100%);
  border-left:4px solid #d5def8;
}

.skill-market-hero {
  border-radius:18px;
  padding:24px 28px 22px;
  background:linear-gradient(90deg,#f2efff 0%, #f7f6ff 44%, #ffffff 100%);
  border:1px solid #edf0ff;
  box-shadow:0 10px 28px rgba(115,131,188,.08);
}
```

```css
.skill-market-shell {
  margin-top:16px;
  border-radius:18px;
  border:1px solid #edf1fb;
  background:#fff;
  box-shadow:0 10px 28px rgba(115,131,188,.08);
  padding:20px;
}

.skill-market-body {
  display:grid;
  grid-template-columns:210px minmax(0,1fr);
  gap:18px;
}

.skill-market-grid {
  display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));
  gap:18px;
}

.skill-market-card {
  min-height:250px;
  border:1px solid #e8ecf8;
  border-radius:16px;
  background:#fff;
  box-shadow:0 6px 18px rgba(120,132,170,.06);
  padding:18px;
}
```

并补充参考图需要的状态色、左侧分类选中态、Hero 装饰块、响应式规则。

- [ ] **Step 4: 重新运行样式断言并确认命名已存在**

Run:

```powershell
rg -n "\\.skill-market-page|\\.skill-market-hero|\\.skill-market-grid|\\.market-switch-link" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 输出命中所有新增样式作用域。

- [ ] **Step 5: 记录阶段提交点**

```bash
git add "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
git commit -m "feat: style skill market page to match reference"
```

如果目录不是 git 仓库，则跳过 commit，并在执行记录中注明原因。

### Task 4: 实现技能市场筛选、状态切换和双向交互

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: 写出将失败的行为断言**

```powershell
rg -n "syncSkillMarketStatDisplay|filterSkillMarketCards|setSkillMarketCardStatus|data-skill-market-action" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

预期：技能市场筛选和状态切换函数不存在。

- [ ] **Step 2: 运行断言并确认失败**

Run:

```powershell
rg -n "syncSkillMarketStatDisplay|filterSkillMarketCards|setSkillMarketCardStatus|data-skill-market-action" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 退出码非 `0`，输出为空或不完整。

- [ ] **Step 3: 写入最小可用交互逻辑**

新增与智能体市场平行的一套技能市场状态映射、筛选和事件绑定逻辑：

```javascript
const skillMarketStatusMap = {
  up: { text: "已上架", badgeClass: "up", buttonText: "下架", buttonClass: "primary-down" },
  wait: { text: "待上架", badgeClass: "wait", buttonText: "上架", buttonClass: "primary-up" },
  down: { text: "已下架", badgeClass: "down", buttonText: "上架", buttonClass: "primary-up" }
};

const skillMarketStats = { total: 256, up: 132, wait: 98, down: 26, today: 6 };
let skillMarketActiveCategory = "all";

function getSkillMarketCards() {
  return Array.from(skillMarketGrid?.querySelectorAll("[data-skill-market-card]") || []);
}

function syncSkillMarketStatDisplay() {
  if (skillMarketTotalCount) skillMarketTotalCount.textContent = String(skillMarketStats.total);
  if (skillMarketUpCount) skillMarketUpCount.textContent = String(skillMarketStats.up);
  if (skillMarketWaitCount) skillMarketWaitCount.textContent = String(skillMarketStats.wait);
  if (skillMarketDownCount) skillMarketDownCount.textContent = String(skillMarketStats.down);
  if (skillMarketTodayCount) skillMarketTodayCount.textContent = String(skillMarketStats.today);
}
```

```javascript
function setSkillMarketCardStatus(card, nextStatus) {
  if (!card || !skillMarketStatusMap[nextStatus]) return;
  card.dataset.status = nextStatus;
  const badge = card.querySelector("[data-skill-market-status]");
  const toggleButton = card.querySelector('[data-skill-market-action="toggle-status"]');
  const config = skillMarketStatusMap[nextStatus];
  if (badge) {
    badge.classList.remove("up", "wait", "down");
    badge.classList.add(config.badgeClass);
    badge.textContent = config.text;
  }
  if (toggleButton) {
    toggleButton.classList.remove("primary-up", "primary-down");
    toggleButton.classList.add(config.buttonClass);
    toggleButton.textContent = config.buttonText;
  }
}

function filterSkillMarketCards() {
  const keyword = (skillMarketSearchInput?.value || "").trim().toLowerCase();
  const status = skillMarketStatusFilter?.value || "all";
  const category = skillMarketCategoryFilter?.value || "all";
  const source = skillMarketSourceFilter?.value || "all";
  const product = skillMarketProductFilter?.value || "all";
  let visibleCount = 0;
  getSkillMarketCards().forEach((card) => {
    const haystack = `${card.dataset.name || ""} ${card.dataset.desc || ""} ${card.dataset.category || ""}`.toLowerCase();
    const matchKeyword = !keyword || haystack.includes(keyword);
    const matchStatus = status === "all" || card.dataset.status === status;
    const matchCategory = (category === "all" || card.dataset.category === category) && (skillMarketActiveCategory === "all" || card.dataset.category === skillMarketActiveCategory);
    const matchSource = source === "all" || card.dataset.source === source;
    const matchProduct = product === "all" || card.dataset.product === product;
    const visible = matchKeyword && matchStatus && matchCategory && matchSource && matchProduct;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });
  skillMarketEmpty?.classList.toggle("active", visibleCount === 0);
  if (skillMarketFooterTotal) skillMarketFooterTotal.textContent = `共 ${visibleCount} 条`;
}
```

```javascript
agentMarketSwitchLink?.addEventListener("click", showSkillMarketPage);
skillMarketSwitchLink?.addEventListener("click", showAgentMarketPage);

skillMarketGrid?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-skill-market-action]");
  if (!button) return;
  const card = button.closest("[data-skill-market-card]");
  if (!card) return;
  const action = button.dataset.skillMarketAction;
  if (action === "detail") {
    showAgentMarketToast?.("技能详情", `查看技能：${card.dataset.name || "当前技能"}`);
    return;
  }
  if (action === "toggle-status") {
    const currentStatus = card.dataset.status || "wait";
    const nextStatus = currentStatus === "up" ? "down" : "up";
    setSkillMarketCardStatus(card, nextStatus);
    filterSkillMarketCards();
  }
});
```

- [ ] **Step 4: 重新运行行为断言并确认逻辑已存在**

Run:

```powershell
rg -n "syncSkillMarketStatDisplay|filterSkillMarketCards|setSkillMarketCardStatus|data-skill-market-action" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 输出命中技能市场统计、筛选、状态切换和按钮动作逻辑。

- [ ] **Step 5: 记录阶段提交点**

```bash
git add "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
git commit -m "feat: add skill market interactions"
```

如果目录不是 git 仓库，则跳过 commit，并在执行记录中注明原因。

### Task 5: 做页面验证与回归检查

**Files:**
- Verify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: 先做静态结构检查**

Run:

```powershell
rg -n "skillMarketPage|agentMarketSwitchLink|skillMarketSwitchLink|skill-market-card|data-skill-market-card" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
```

Expected: 所有核心页面和交互标识都能命中。

- [ ] **Step 2: 做页面截图级验证**

Run:

```powershell
npx.cmd --yes --package playwright playwright screenshot "file:///C:/Users/Administrator/Desktop/%E5%8E%9F%E5%9E%8B/V0.3-%E6%A0%87%E7%AD%BE%E7%89%88/%E6%99%BA%E8%83%BD%E5%B9%B3%E5%8F%B0%E4%B8%8EYonClaw%E8%9E%8D%E5%90%88%E6%96%B0%E5%8E%9F%E5%9E%8BV260521.html" "C:\\tmp\\skill-market-check.png" --viewport-size=1920,1000
```

Expected: 能生成截图文件，用于肉眼检查智能体市场入口是否出现。

- [ ] **Step 3: 做切页与筛选行为验证**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\\npm-cache\\_npx\\e41f203b7505f1fb\\node_modules"; node -e "const { chromium } = require('playwright'); (async()=>{ const browser=await chromium.launch(); const page=await browser.newPage({viewport:{width:1920,height:1000}}); await page.goto('file:///C:/Users/Administrator/Desktop/%E5%8E%9F%E5%9E%8B/V0.3-%E6%A0%87%E7%AD%BE%E7%89%88/%E6%99%BA%E8%83%BD%E5%B9%B3%E5%8F%B0%E4%B8%8EYonClaw%E8%9E%8D%E5%90%88%E6%96%B0%E5%8E%9F%E5%9E%8BV260521.html'); await page.locator('#agentMarketSwitchLink').click(); const skillVisible = await page.locator('#skillMarketPage').evaluate(el => el.classList.contains('active')); await page.locator('#skillMarketSearchInput').fill('文档'); const count = await page.locator('#skillMarketGrid [data-skill-market-card]:not([hidden])').count(); await page.locator('#skillMarketSwitchLink').click(); const agentVisible = await page.locator('#agentMarketPage').evaluate(el => el.classList.contains('active')); console.log(JSON.stringify({ skillVisible, count, agentVisible })); await browser.close(); })();"
```

Expected: 输出类似 `{"skillVisible":true,"count":1,"agentVisible":true}`，证明切页和筛选可用。

- [ ] **Step 4: 做需求清单回读**

检查以下 6 项：

```text
1. 智能体市场标题右侧是否出现“切换至技能市场”
2. 点击后是否进入新技能市场页，而不是旧技能管理页
3. 技能市场页是否具备 Hero、统计卡、筛选、分类栏、卡片区、分页
4. 技能市场页是否支持搜索和多筛选
5. 技能卡片是否支持详情和上架/下架切换
6. 是否可以从技能市场切回智能体市场
```

Expected: 6 项全部满足；若有未满足项，回到对应任务继续修正。

- [ ] **Step 5: 记录最终提交点**

```bash
git add "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"
git commit -m "feat: add skill market view and switch flow"
```

如果目录不是 git 仓库，则跳过 commit，并在交付说明中明确说明“当前目录不是 git 仓库，未执行提交”。
