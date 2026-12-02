import { Agent, Chat, Code, DocPage, Maintainer, Matrix, Note, ToolCall, ToolResult, You, pageHref } from "../doc-kit";

/* 本页的流程、交付物、规矩都抄自 Wildskills 的 handoff/flow.json（main），
   服务说明和 Codex 规则抄自 handoff/server.py、安装器 core/codex_wire.py。
   流转表改了要回来对一遍。负责人姓名、飞书链接不放公开站：在流转服务的返回里。 */

export const handoff: DocPage = {
  group: "使用指南", label: "研发流转", title: "研发流转与技能",
  intro: "公司研发按「需求 → 解决方案 → 算法自测 → IQ 评测 → 验收与归档」流转，每个交付物有对应的技能（skill）定最低质量。安装器 0.3.98 起给 Claude Code 和 Codex 接上一个本机的流转服务，AI 由此知道该交什么、用哪个技能、交给谁。",
  keywords: ["研发流转", "流转", "工作流", "PDM", "交付物", "流转服务", "aiigovernance-handoff", "aiig-handoff", "handoff_flow", "handoff_skill_for", "handoff_check", "flow.json", "方案评审", "根因分析", "优化自测", "算法自测", "IQ 评测", "旧副本", "skills-backup", "按流程", "按流程做完", "从需求做到 IQ 评测", "缺什么材料"],
  sections: [
    {
      id: "flow", title: "流程一览",
      body: <>
        <Code>{`需求 → 解决方案 → 算法自测 → IQ 评测 → 验收与归档`}</Code>
        <p>流程来自质量计划「第一个质量月建设输出」和 11/13 精简后的流程图，原来的根因分析、优化方案、优化自测都并进了「解决方案」。四条总规矩：</p>
        <ul>
          <li>节点顺序固定。</li>
          <li>完整性统计以「当前阶段及之前」为应交付范围。</li>
          <li>skill 定义的是最低交付质量，不代替评审。</li>
          <li>根因分析、优化评估并入解决方案节点。</li>
        </ul>
        <Matrix
          head={["节点", "负责职能", "交给下一步要满足", "不通过"]}
          rows={[
            ["1. 需求", "PM、产品", "每个需求开始前在 PDM 会议上对齐", "需求不过回人确认"],
            ["2. 解决方案", "算法、优化", "需求或问题进来一周内有方案框架初版；数据登记；版本管控", "—"],
            ["3. 算法自测", "算法", "每个 milestone 设中间版本交算法自测报告；报告「整体结论」是通过或有条件通过，且「流转IQ」选了流转（skill 的表单不填不让导出）", "整体结论为打回或需再测：回解决方案"],
            ["4. IQ 评测", "IQ、测试", "IQ 评测报告完整性检查 PASS（七个必查标题全在）；至少 3 问使用人", "回方案迭代"],
            ["收尾：验收与归档", "TPM", "—", "—"],
          ]}
        />
        <p>「交给下一步要满足」这一列是提示，不是程序拦截：没有程序会拦着带着不合格的东西往下交。交付物合不合格，由各自的 skill 把关，见下一节。</p>
      </>,
    },
    {
      id: "deliverables", title: "交付物、模板和技能",
      body: <>
        <Matrix
          head={["节点", "交付物", "技能", "什么时候用", "模板"]}
          rows={[
            ["需求", "需求文档", "暂无，按模板写", "每个需求开始前", "需求文档--【ZoomSR 2026H2】"],
            ["解决方案", "方案评审文档", <><code key="s">tech-review-doc</code>（试用）</>, "需求或问题进来一周内出方案框架初版；之后用同一个文档做方案演进跟踪", "技术方案总览 - XX算法；算法方案演进文档模板 v2.0"],
            ["解决方案", "根因分析报告", <code key="s">root-cause-analysis</code>, "只对一直未解决的问题，做在方案之前；结论写进方案的问题定义", "XXX问题根因分析报告模板"],
            ["解决方案", "部署风险评估", <code key="s">perf-mem-entry-exit-standard</code>, "方案基本明确后；结论写进方案的部署风险项", "算法性能优化方案模版"],
            ["解决方案", "优化自测报告", <code key="s">algo-opt-selftest</code>, "方案基本明确后、需要部署风险的具体数值时；结论写进方案的部署风险项", "优化自测报告"],
            ["算法自测", "算法自测报告", <><code key="a">alg-selftest-report</code>；正式调参一轮用 <code key="b">/algorithm-version-compare</code></>, "每个 milestone 的中间版本", "算法自测报告 - [算法名称]（日期）"],
            ["算法自测", "代码质量自测（可选）", <code key="s">bst-code-review</code>, "矩阵里写「关闭，回归到每次会议确认」", "—"],
            ["IQ 评测", "IQ 评测报告", <code key="s">iq-report-title-completeness-check</code>, "按模板写，写完用技能验收", "IQ 算法效果评测报告--完整性检查用V2.0"],
            ["IQ 评测", "性能测试", "暂无（测试职能）", "—", "BST-CETEST-算法性能内存测试.xlsx"],
            ["验收与归档", "版本归档", "暂无（TPM 人工归档）", "IQ 评测通过以后", "写 SVN 地址、版本号、验收结论、遗留问题"],
          ]}
        />
        <p>每个技能自己卡着最低质量，例如：IQ 检查七个标题不全就是 NG；算法自测的结论和「流转IQ」不填不让导出；优化自测的 E 级错误不清零不出报告；根因分析没有证据的原因不进结论。技能的负责人写在各自 <code>SKILL.md</code> 的 <code>metadata.owner</code>，技能的全部说明见 <a href={pageHref("skills") + "#catalog"}>Skill 目录</a>。模板的飞书链接在流转服务的返回里，问 AI 就有。</p>
        <Note title="algorithm-version-compare 只能自己敲">正式调参一轮要你自己输入 <code>/algorithm-version-compare</code>，AI 不会替你发起。日常的对比和自测报告说自然话就行，例如「出个自测报告」「对比新旧结果」。</Note>
      </>,
    },
    {
      id: "who", title: "谁告诉 AI 流程，谁调用技能",
      body: <>
        <Matrix
          head={["角色", "是什么", "在哪里"]}
          rows={[
            ["流转表", <>Wildskills 仓的 <code key="f">handoff/flow.json</code>：节点、交付物、技能、模板、流转条件，都是原文</>, "安装到项目时在 .governance/Wildskills/handoff/，跟着 framework-sync 更新；只装数据工具时在本机的技能库里，跟着安装包更新"],
            ["流转服务", <>本机的 MCP 服务，Claude Code 里叫 <code key="a">aiigovernance-handoff</code>，Codex 里叫 <code key="b">aiig-handoff</code>，同一个程序 <code key="c">handoff/server.py</code></>, "开会话时由 Claude Code 或 Codex 自己起，不联网，不连公司服务器"],
            ["调用技能的", "Claude Code 或 Codex 自己", "技能链在个人目录或项目的技能目录里；AI 按技能描述挑，或者你敲 /名字"],
          ]}
        />
        <p><b>流转服务只回文字，不会、也不能替 AI 执行技能。</b>它告诉 AI 用哪个技能、<code>SKILL.md</code> 在哪、交给下一步要满足什么；真正加载技能、照技能里的步骤做事的是 Claude Code 或 Codex。技能里要写飞书、连设备、跑程序的步骤，照技能自己的规矩先问你。</p>
        <p>流转服务有三个工具：</p>
        <Matrix
          head={["工具", "做什么", "什么时候调"]}
          rows={[
            [<code key="t">handoff_skill_for</code>, "按交付物名字查该用哪个技能：技能名、调用方式、SKILL.md 路径、版本、什么时候用、模板、交出去的条件，以及登记流转用的几项", "你要写、改或检查某个交付物"],
            [<code key="t">handoff_flow</code>, "返回流转的原文：节点、负责职能、规矩、交付物和技能、流转条件、交给谁、不通过回哪", "你问流程、下一步交给谁、要满足什么"],
            [<code key="t">handoff_check</code>, "查技能装好没有：技能库是哪一版，每个技能在不在、Claude Code 和 Codex 能不能加载，个人目录里有没有旧副本。只报告，不改、不挪、不删文件", "你问技能装好了没有、为什么没生效"],
          ]}
        />
        <p>服务的说明会在会话一开始进到 AI 的提示里，原文如下：</p>
        <Code>{`本服务告诉你公司研发怎么流转、每个交付物用哪个 skill 产出。
流转：需求 → 解决方案 → 算法自测 → IQ 评测 → 验收与归档；IQ 评测不通过回解决方案。
1. 用户要写、改或检查流转里的交付物（需求文档、方案评审文档、根因分析报告、部署风险评估、优化自测报告、算法自测报告、IQ 评测报告、性能测试、版本归档），先调 handoff_skill_for，用返回的 skill 产出；返回「暂无 skill」就按返回的模板写。
2. 用户问流程、下一步交给谁、要满足什么才能交，调 handoff_flow，照返回的原文答；写着「原文未定」的就说原文未定，不要自己补规矩。
3. 用户问技能装好没有、为什么没生效，调 handoff_check，把缺什么、怎么补原样告诉用户。
4. skill 是最低质量要求，不代替评审。skill 里写飞书、连设备、跑程序的步骤，照 skill 自己的规矩先问用户。
5. 技能列表里没有返回的 skill 时，读返回的 SKILL.md 路径照做。
6. 交付物做完以后，问用户要不要把这次流转登记到数据中台。用户说要，就用 aiigovernance-records 的 manage_handoff_events 登记（action=register）：节点、交付物、skill 和版本照 handoff_skill_for 返回的 record 填，项目和模块问用户；写之前把各项列给用户，用户说是才写。用户问「我经过了哪些流转」，也用它查（action=list）。`}</Code>
        <p>Codex 只看服务说明不会照着做（2026-11 在 Codex 上实测过），所以本机有 Codex 时，安装器还在 <code>~/.codex/AGENTS.md</code> 里写一段规则，用自己的 <code>AIIG-HANDOFF</code> 标记，卸载时只摘这一段。下面是 0.3.99 的原文：</p>
        <Code>{`# 研发流转

要写、改或检查研发交付物（需求文档、方案评审文档、根因分析报告、部署风险评估、优化自测报告、算法自测报告、IQ 评测报告、性能测试、版本归档）时，先调 aiig-handoff 的 handoff_skill_for，按返回的 SKILL.md 路径读 skill 照做；返回「暂无 skill」就按返回的模板写，不要换用别的 skill。问流程用 handoff_flow，问技能装没装用 handoff_check。交付物做完问用户要不要登记流转，要就用 aiig-records 的 manage_handoff_events，写前列清单等用户说是。`}</Code>
        <p>0.3.98 的这段只列了 6 个交付物，没有需求文档、性能测试、版本归档。实测说「写个需求文档」时，Codex 没查流转，去用了别的通用技能。0.3.99 起列全，重跑一次安装器这一段就换成新的，这段以外的内容不动。</p>
      </>,
    },
    {
      id: "trigger", title: "怎么用：你说什么，AI 做什么",
      body: <>
        <p>只有你开口才会用到流转。AI 不会自己发起流转：它不知道 milestone 到没到，也不知道谁该交什么了。</p>
        <Matrix
          head={["你这样说", "AI 会做什么"]}
          rows={[
            ["直接敲技能名，例如 /algo-opt-selftest", "你点了名，直接执行这个技能，不查流转"],
            ["说到某个交付物，例如「这版优化完了，出个优化自测报告」「这个问题一直没解决，做个根因分析」", "先调 handoff_skill_for，拿到该用的技能、模板和交出去的条件；再加载这个技能照做；做完告诉你交给谁、要满足什么，问你要不要登记流转"],
            ["问流程，例如「算法自测做完了，下一步交给谁」「交 IQ 之前要满足什么」", "调 handoff_flow，照流转表原文答，不自己补规矩"],
            ["问安装，例如「检查一下技能装好了没有」「/tech-review-doc 怎么不出来」", "调 handoff_check，把缺什么、怎么补告诉你"],
          ]}
        />
        <p><b>匹配交付物的规则写死在服务里，不靠 AI 猜：</b>先去掉空格和标点、统一大小写，和每个交付物的名字、别名、技能名比，一样就是它；没有一样的，再看是不是互相包含。对得上的只有一个就返回这一个；对得上好几个就返回候选，AI 要问你选哪个；一个都没对上就列出全部交付物名字。</p>
        <Note title="不是每次都一定先查流转">服务说明和技能描述都是给 AI 的提示，AI 大多会照做，但不保证每次。2026-12-02 实测：Claude Code 和 Codex 各开 10 个新会话，每次说一句话、不点技能名，两边都是 9 句调了流转服务。你的话正好对上某个技能的描述时（比如「优化自测报告」本来就写在 algo-opt-selftest 的描述里），AI 可能先进技能、后查流转，也可能跳过流转服务。交付物的质量一样由技能保证，少的是模板链接和「交给谁、要满足什么」的提醒；想要这些，接着问一句「按流转交出去要满足什么」。</Note>
      </>,
    },
    {
      id: "whole-flow", title: "按流程一路做下去",
      body: <>
        <p>你可以不说具体交付物，直接让 AI「按流程做」。它会先查流转，告诉你接下来几步各交什么、用哪个技能，然后问你要材料。它不会自己一口气跑完：很多材料只有你有，有的判断也只能你来下。</p>
        <Matrix
          head={["你这样说", "AI 会做什么"]}
          rows={[
            ["按流程做完这个", "先查流转，列出各个节点和对应的技能，再问你要做哪一项、材料在哪（代码、结果目录、报告文件、飞书链接）。在一直聊着的会话里说，它会从前面的对话知道「这个」是什么"],
            ["这版优化好了，按流程做到 IQ 评测", "排出从解决方案收尾到 IQ 评测的步骤，说明哪些事它不能替你做，再把一路要的东西编号列出来，例如这版是性能优化还是效果优化、方案文档的链接、代码在哪，让你按编号回"],
            ["我们有个新需求：〈内容〉，按流程从需求一直做到 IQ 评测", "列出五个节点和每一步它能做的部分，从需求文档开始（按模板写），先问项目和平台、现在的问题、要达到什么目标"],
          ]}
        />
        <Chat title="只有一个需求，要一路做到 IQ 评测（节选）">
          <You>我们有个新需求：夜景降噪要提升暗部细节。按流程从需求一直做到 IQ 评测</You>
          <ToolCall tool="handoff_flow" args="（不用参数，取整个流程）" />
          <ToolCall tool="handoff_skill_for" args="deliverable：需求文档" />
          <Agent>
            <p>这个需求要走五个节点：需求 → 解决方案 → 算法自测 → IQ 评测 → 验收与归档。有几步要你们自己做或在会上定，我没法一口气做到 IQ 评测。（下面列出每个节点的交付物、交出去的条件、它能做的部分。）</p>
            <p>先从第 1 步需求文档开始，按模板写。请你提供：项目和平台；现在的问题（暗部是涂抹、纹理丢失还是发糊，什么照度下出现，有没有样图）；目标……</p>
          </Agent>
        </Chat>
        <p><b>这几件事 AI 替不了你：</b></p>
        <ul>
          <li>需求要在 PDM 会上对齐。AI 能起草需求文档，对齐得你们开会定。</li>
          <li>流程里没有「写算法」这一步。方案定了以后，算法要有人实现、跑出结果；写代码 AI 可以在普通对话里帮你，但那不算流转的一个节点。</li>
          <li>算法自测时，每个场景是变好还是变差、整体结论、「流转IQ」选不选流转，都由你在评审页上填，AI 不评价效果。</li>
          <li>IQ 评测报告由 IQ 组按模板写，AI 只在写完后检查标题全不全；「至少 3 问使用人」也要人去问。</li>
          <li>连手机、在飞书上建文档、跑程序之前，以及登记流转记录之前，AI 都会先问你。</li>
        </ul>
        <p><b>想一次看到整条路要准备什么，</b>就多说一句：「把每一步要我准备的材料一次列出来」。默认它只问眼前这一步要的材料。</p>
        <p><b>从需求到 IQ 评测通常要好几周，会跨很多次对话。</b>流转服务不记得你做到哪了，每次开新对话，说清楚现在在哪一步就行：</p>
        <Matrix
          head={["阶段", "这么说"]}
          rows={[
            ["需求", "写个需求文档：〈内容〉"],
            ["解决方案", "把方案整理成评审文档；评估一下部署风险；出个优化自测报告"],
            ["算法自测", "对比新旧结果出算法自测报告，旧的在〈目录〉，新的在〈目录〉"],
            ["IQ 评测", "检查这份 IQ 评测报告完不完整，〈文件或链接〉"],
            ["随时", "下一步交给谁；交 IQ 之前要满足什么"],
          ]}
        />
        <Note title="这是给 AI 的说明，不是硬规定">先查流转、列出要补的材料，靠的是服务说明和技能描述，实测里绝大多数时候 AI 会这么做，但不保证每次。哪次它直接上手做、没列材料，问一句「按流程缺什么材料」就行。</Note>
      </>,
    },
    {
      id: "chat", title: "对话示例",
      body: <>
        <p>下面四段是 2026-12-02 的真实对话（节选），用的是装了「只装数据工具」和技能库的机器。每段都是新开的 Claude Code 会话，说一句话、不点技能名。本机路径、负责人和飞书链接换成了占位。Codex 的走法一样：先调 <code>aiig-handoff</code> 的工具，再去读返回的 <code>SKILL.md</code>。</p>
        <Chat title="出一份优化自测报告">
          <You>这版优化完了，出个优化自测报告</You>
          <ToolCall tool="handoff_skill_for" args="deliverable：优化自测报告" />
          <ToolCall tool="Skill" args="algo-opt-selftest" />
          <Agent>
            <p>按团队流程，优化自测报告要用 <code>algo-opt-selftest</code> 技能来出（v2.4.1）。当前工作目录是空的，所以这是第一次在这里跑。开测之前要先跟你确认几项信息：这些没法从设备或代码里推出来，猜错的话，10 轮耗时和 10 轮内存测量就白跑了。</p>
            <p>必填 6 项：仿真脚本路径、要测的进程名或包名、耗时关键字、bypass 命令、配置文件目录、仿真输入图。建议一起给：算法 log 路径、算法库版本号和对比的基线版本号、产品名……</p>
          </Agent>
        </Chat>
        <Chat title="没有技能的交付物：需求文档">
          <You>写个需求文档</You>
          <ToolCall tool="handoff_skill_for" args="deliverable：需求文档" />
          <Agent>
            <p>我查了公司的流程：需求文档是第一个环节，在每个需求开始前写，写完交给「解决方案」环节。交出去之前要先在 PDM 会议上对齐。这类文档没有专门的生成工具，按团队模板写：需求文档--【ZoomSR 2026H2】（飞书链接）。</p>
            <p>请告诉我下面几点，有大概的就行，缺的我先留空标出来：做什么、为什么做、目标和验收标准、限制条件、写成什么形式。</p>
          </Agent>
        </Chat>
        <Chat title="问流程：下一步交给谁">
          <You>算法自测做完了，下一步交给谁</You>
          <ToolCall tool="handoff_flow" args="node：算法自测；node：IQ 评测" />
          <Agent>
            <p>算法自测之后交给 IQ 评测，这个节点由 IQ 和测试两个职能负责。交出去之前要满足两条（流程原文）：</p>
            <ol>
              <li>每个 milestone 都要设一个中间版本，并交一份算法自测报告（模板：算法自测报告 - [算法名称]（日期））。</li>
              <li>报告的「整体结论」要选通过或有条件通过，「流转IQ」要选流转。这些表单不填，<code>alg-selftest-report</code> 不让导出。</li>
            </ol>
            <p>整体结论是「打回」或「需再测」时，要退回解决方案节点。IQ 评测那边会用 <code>iq-report-title-completeness-check</code> 检查七个必查标题，检查通过、并且至少问过 3 个使用人后，才进入「验收与归档」。</p>
          </Agent>
        </Chat>
        <Chat title="技能怎么不出来">
          <You>我输入 /tech-review-doc 怎么不出来</You>
          <ToolCall tool="handoff_check" args="（不用参数）" />
          <Agent>
            <p>这个 skill 本身装好了，版本 0.2.0，和技能库里的版本一致。最可能的原因：你输入命令的那个窗口，是在装之前打开的，已经开着的会话要重新打开才会读到新加的 skill。把那个窗口关掉重开，再输入 <code>/tech-review-doc</code>。</p>
            <p>另外，检查时还发现 3 个 skill 用的是个人目录里的旧副本，不是技能库里的新版，例如 bst-code-review 现在用的是 1.3.0，技能库里是 2.4.4。修复方法：重跑安装器，在完成页勾选把这几份旧副本挪到备份目录。</p>
          </Agent>
        </Chat>
        <p>做完交付物要登记流转的，见下一节和<a href={pageHref("data-web") + "#handoffs"}>网页上的「流转记录」</a>。</p>
      </>,
    },
    {
      id: "example", title: "一次查询返回什么",
      body: <>
        <p>下面是流转服务对「优化自测报告」的真实返回（节选：SKILL.md 路径、飞书链接、负责人换成了占位）。这次是在一台没装技能的机器上跑的，所以 <code>loadable</code> 两项都是 false。</p>
        <ToolCall tool="handoff_skill_for" args="deliverable：优化自测报告" />
        <ToolResult>
          <Code>{`{
 "title": "优化自测报告",
 "when": "方案基本明确后、需要部署风险的具体数值时；结论写进方案的部署风险项",
 "templates": [{"title": "优化自测报告", "url": "（飞书链接）"}],
 "skills": [{
   "name": "algo-opt-selftest",
   "invoke": "说「做个优化自测报告」或输入 /algo-opt-selftest",
   "skill_md": "<技能库>/skills/optimization/algo-opt-selftest/SKILL.md",
   "in_library": true, "version": "2.4.1", "owner": "（负责人）",
   "loadable": {"claude": false, "codex": false}
 }],
 "node": {"order": 2, "title": "解决方案"},
 "handoff_to": "算法自测",
 "handoff_conditions": ["需求或问题进来一周内有方案框架初版", "数据登记", "版本管控"],
 "record": {
   "node_id": "solution", "node_title": "解决方案",
   "deliverable_id": "optimization-selftest", "deliverable_title": "优化自测报告",
   "skill_name": "algo-opt-selftest", "skill_version": "2.4.1",
   "handoff_to": "algo-selftest", "handoff_to_title": "算法自测",
   "flow_version": "1@<Wildskills 提交>"
 }
}`}</Code>
        </ToolResult>
        <ul>
          <li><code>loadable</code> 说的是这台机器上 Claude Code、Codex 能不能直接加载这个技能。装好以后 Claude Code 那一项是 true；加载不了的，AI 就照 <code>skill_md</code> 的路径读文件照做。</li>
          <li><code>record</code> 是登记流转记录时要填的几项，AI 照抄，不用自己拼。</li>
          <li>问「需求文档」会返回 <code>{'"note": "暂无 skill，按模板写"'}</code> 和模板。</li>
          <li>只说「自测」会返回三个候选：优化自测报告、算法自测报告、代码质量自测，并提示「对得上的不止一个，请问用户选哪个，不要猜」。</li>
        </ul>
      </>,
    },
    {
      id: "register", title: "登记流转记录",
      body: <>
        <p>交付物做完，AI 会问要不要把这次流转登记到数据平台的某个模块下。你说要，它问项目和模块，把节点、交付物、技能和版本、结论、交给哪一步、文档链接列给你看，你说是才写。登记人是你本人，由平台按设备身份认定。</p>
        <p>以后问「我经过了哪些流转」「这个模块最近的流转」，AI 会去查。网页上看和撤回见 <a href={pageHref("data-web") + "#handoffs"}>网页登记教程的「流转记录」</a>。</p>
        <Note title="版本要求">对话里登记要安装器 0.3.98 以上（后台同步程序 0.4.30）。老版本没有这个工具，别的功能不受影响。</Note>
      </>,
    },
    {
      id: "install", title: "怎么装上",
      body: <>
        <Matrix
          head={["装法", "流转服务", "技能"]}
          rows={[
            ["安装到项目", "项目的技能库里有 handoff/server.py 就接上（.mcp.json；有 Codex 时也写 .codex/config.toml）。同一台机器上已装的其他项目一起补上", "项目的 .claude/skills，跟着 framework-sync 更新"],
            ["只装数据工具", <>勾上「同时装 Wildskills 技能库」（默认勾上）才写用户级的流转服务，见<a key="a" href={pageHref("data") + "#data-only"}>只装数据工具</a></>, "全部技能（版本与治理那一组除外）链进 ~/.claude/skills，有 Codex 时也链进 ~/.agents/skills；重跑一次就是升级"],
          ]}
        />
        <ul>
          <li>升级前就开着的 Claude Code 会话还是旧程序，升级后重开一次会话。</li>
          <li>项目里第一次出现流转服务时，Claude Code 会问要不要启用，选启用。</li>
          <li>项目的技能库还是旧的（没有 handoff 目录）时不接，安装日志里写明原因。在那个项目里跑一次 framework-sync，再在安装器里选它装一次。</li>
        </ul>
      </>,
    },
    {
      id: "check", title: "技能没生效时",
      body: <>
        <p>先让 AI 查：说「检查一下技能装好了没有」。<code>handoff_check</code> 会逐个列出流转里的技能在不在技能库里、Claude Code 和 Codex 能不能加载、个人目录里有没有旧副本，每个问题后面跟着怎么补，例如：</p>
        <Code>{`{"skill": "algo-opt-selftest", "problem": "Claude Code 加载不到",
 "fix": "重跑安装器的「只装数据工具」，勾上「同时装 Wildskills 技能库」"}`}</Code>
        <p><b>最常见的原因是个人目录里的旧副本。</b>同名时 Claude Code 先用个人目录（<code>~/.claude/skills</code>）里的。以前照飞书说明页把技能拷进去的，会一直用那份旧版，技能库的新版被压住。</p>
        <ul>
          <li>安装器装完，完成页会列出个人目录里和技能库同名（或者用的是飞书时期的旧名）、又不是安装器放的目录，带它的版本和技能库的版本。</li>
          <li>每行一个勾选框，默认都不勾。勾了的挪到同级的 <code>skills-backup</code> 文件夹（例如 <code>~/.claude/skills-backup/tech-review-doc-20261202</code>），不删除；要恢复就挪回去。</li>
          <li>0.3.99 起，装了「只装数据工具」技能库的机器，挪完马上换成技能库那份。0.3.98 上挪过、技能不见了的，装 0.3.99 重跑一次「只装数据工具」就补上。只装过项目的机器，挪完以后项目里用的是项目技能库那份。</li>
          <li>不能在原目录里改个文件夹名了事：Claude Code 按 <code>SKILL.md</code> 里写的名字认，改了文件夹名照样加载。</li>
        </ul>
        <p>还不行，按顺序查：安装器版本；<code>.mcp.json</code> 或用户级配置里有没有 <code>aiigovernance-handoff</code>；Claude Code 第一次问的时候选没选启用。</p>
      </>,
    },
    {
      id: "maintain", title: "怎么改流转表",
      body: <>
        <p>流转表和技能在同一个仓库，改法相同：</p>
        <ol>
          <li>改 Wildskills 的 <code>handoff/flow.json</code>，开 PR。</li>
          <li>合并前在仓库根目录跑 <code>python check-skills.py</code> 和 <code>bash run-tests.sh</code>。第四项检查会核对流转表里每个技能的路径都在、<code>SKILL.md</code> 的名字和表里一致、每个技能都写了负责人。</li>
          <li>合进 main 后，安装到项目的跑 framework-sync 就拿到；只装数据工具的机器等下一版安装器，重跑一次「只装数据工具」。</li>
        </ol>
        <Maintainer><p>流转表是飞书「中台 MVP 矩阵」和质量计划的人工同步，矩阵改了要有人提 PR。原文没写的格子写「原文未定」，服务原样返回，AI 不许自己补。本页的流程表、交付物表、服务说明和 Codex 规则是从 <code>handoff/flow.json</code>、<code>handoff/server.py</code> 和安装器 <code>core/codex_wire.py</code> 抄来的，改了那几处要回来对一遍。</p></Maintainer>
      </>,
    },
  ],
};
