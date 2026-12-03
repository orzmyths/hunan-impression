/* 韶山印象 语言与外观 · Language and look for Hunan Impression
 * 中文（默认）/ English 切换，以及玻璃外观（glassmorphism）。
 * Chinese (default) / English toggle, and the glass look.
 *
 * 只改「显示」的文字。资料、计算与保存的数值一律不变：班次、扣款原因、员工名单
 * 仍以中文储存，所以切换语言不会影响已保存的记录或 CSV 内容。
 * Only the displayed text changes. Stored data, calculations and saved values are never
 * touched: shift names, deduction reasons and staff lists stay in Chinese on disk.
 *
 * 中文模式不做任何替换，画面与改动前完全相同。
 * In Chinese mode nothing is replaced, so the screen is identical to before.
 */
(function (root) {
  'use strict';

  var LANG_KEY = 'hunan-impression-lang';
  var LOOK_KEY = 'hunan-impression-look'; // 旧设定，仅用于清除 legacy key, cleared on load

  // 中文 → English 对照表。较长的词组会先被替换。
  // Chinese to English table. Longer phrases are replaced first.
  var PAIRS = [
    // —— 标点 punctuation（最后替换 applied last by length）——
    ['（', ' ('], ['）', ') '], ['。', '. '], ['，', ', '], ['、', ', '], ['：', ': '],
    ['；', '; '], ['「', '"'], ['」', '"'], ['？', '?'], ['！', '!'], ['…', '...'], ['＋', '+'],

    // —— 共用 shared ——
    ['Hunan Impression 韶山印象', 'Hunan Impression'],
    ['记录页 Records', 'Records'],
    ['韶山印象', 'Hunan Impression'],
    ['服务费分配', 'Service charge split'],
    ['使用前请先阅读', 'Please read before you use'],
    ['记录页', 'Records page'],
    ['回到韶山印象服务费分配', 'Back to service charge split'],
    ['查看记录页', 'View records'],
    ['进阶设置', 'Advanced settings'],
    ['回到简单模式', 'Back to simple mode'],
    ['新班次', 'New shift'],
    ['员工卡', 'Staff cards'],
    ['结果（需修正）', 'Results (needs fixing)'],
    ['历史记录', 'History'],
    ['结果', 'Results'],
    ['示例名单', 'Sample list'],
    ['示例员工的名称与百分比仅供测试，不是韶山印象的真实规则。请替换为真实员工卡后，再删除示例。',
      'Sample names and percentages are for testing only and are not the real rules of Hunan Impression. Replace them with real staff cards, then delete the samples.'],
    ['删除示例员工卡', 'Delete sample staff cards'],
    ['此浏览器无法保存数据（存储被封锁）。关闭页面前请先导出备份。',
      'This browser cannot save data (storage is blocked). Export a backup before closing the page.'],
    ['示例服务员', 'Sample server '],
    ['示例厨师', 'Sample cook '],
    ['示例传菜员', 'Sample runner'],
    ['示例收银员', 'Sample cashier'],
    ['示例洗碗工', 'Sample dishwasher'],
    ['已停用，不计算', 'Inactive, not counted'],
    ['已停用', 'Inactive'],
    ['示例', 'Sample'],
    ['继续', 'Continue'],
    ['取消', 'Cancel'],
    ['关闭', 'Close'],
    ['删除', 'Delete'],
    ['编辑', 'Edit'],
    ['合计', 'Total'],
    ['服务员', 'Server'],
    ['厨房', 'Kitchen'],
    ['传菜员', 'Runner'],
    ['收银员', 'Cashier'],
    ['其他', 'Other'],
    ['午市', 'Lunch'],
    ['晚市', 'Dinner'],
    ['上菜顺序错误', 'Served in wrong order'],
    ['餐点破损', 'Damaged food'],
    ['客人投诉', 'Guest complaint'],
    ['迟到', 'Late arrival'],
    ['模式 B（角色比例后按工时）', 'Mode B (role share, then by hours)'],
    ['模式 A（直接百分比）', 'Mode A (direct percentage)'],
    ['模式 A（预设）', 'Mode A (default)'],
    ['模式 B', 'Mode B'],
    ['归店家（由餐厅保留）', 'Kept by house (retained by the restaurant)'],
    ['归店家', 'Kept by house'],
    ['送回池（与其他上班员工分摊）', 'Back to pool (shared with other staff on shift)'],
    ['送回池（重新分配）', 'Back to pool (redistributed)'],
    ['送回池', 'Back to pool'],
    ['店家留下', 'Kept by the house'],
    ['店家保留', 'House kept'],
    ['店家', 'house'],
    ['历史', 'History'],
    ['模式', 'Mode'],
    ['日期', 'Date'],
    ['班次', 'Shift'],
    ['服务费池', 'Service charge pool'],
    ['服务费总额', 'Service charge total'],
    ['服务费（今天要分的钱）', 'Service charge (money to split today)'],
    ['服务费', 'Service charge'],
    ['净销售额', 'Net sales'],
    ['仅供记录', 'for records only'],
    ['额外自愿小费，如有', 'Extra voluntary tips, if any'],
    ['额外小费是独立的小池，不会与服务费混合。', 'Extra tips are a separate pool and are never mixed with the service charge.'],
    ['额外小费（独立小池）', 'Extra tips (separate pool)'],
    ['额外小费（独立）', 'Extra tips (separate)'],
    ['额外小费（另计）', 'Extra tips (paid separately)'],
    ['额外小费另外发放', 'Extra tips are paid separately'],
    ['额外小费', 'Extra tips'],
    ['独立的小池，不会与服务费混合。', 'Separate pool, never mixed with the service charge.'],
    ['选填', 'optional'],
    ['留空', 'leave blank'],
    ['例如', 'e.g.'],
    ['人数', 'Headcount'],
    ['上班人数', 'Staff on shift'],
    ['每人', 'per person'],
    ['人', 'people'],
    ['小时', 'hours'],
    ['每小时', 'per hour'],
    ['未填工时', 'Hours not entered'],
    ['工时', 'hours'],
    ['占比', 'share'],
    ['占池比例', 'Share of pool'],
    ['基本', 'Base'],
    ['卡片', 'Card'],
    ['毛额', 'Gross'],
    ['实拿', 'Take-home'],
    ['实发金额（服务费）', 'Take-home (service charge)'],
    ['实发', 'take-home'],
    ['扣款合计', 'Deductions total'],
    ['扣款', 'Deduction'],
    ['员工', 'staff'],
    ['角色', 'Role'],
    ['备注', 'Note'],
    ['原因', 'Reason'],
    ['金额去向', 'Where the money goes'],
    ['去向', 'destination'],
    ['导出备份（JSON）', 'Export backup (JSON)'],
    ['导入备份', 'Import backup'],
    ['导出 CSV', 'Export CSV'],
    ['导出表格（CSV）', 'Export spreadsheet (CSV)'],
    ['复制到剪贴板', 'Copy to clipboard'],
    ['下载文件', 'Download file'],
    ['复制下方文字，贴入表格或文件。文件名：', 'Copy the text below and paste it into a sheet or file. File name: '],
    ['复制被阻止，请手动选取文字复制。', 'Copy was blocked, please select the text and copy it manually.'],
    ['已复制。', 'Copied.'],
    ['文件已保存。', 'File saved.'],
    ['文件未保存。', 'File not saved.'],
    ['对账', 'Reconciliation'],
    ['核对：实发 + 店家保留 = 服务费池', 'Check: take-home + house kept = service charge pool'],
    ['✓ 精准到分相符', '✓ Matches to the cent'],
    ['✗ 不相符', '✗ Does not match'],
    ['不相符', 'Does not match'],
    ['分完了，一分不差', 'Fully split, not a cent off'],

    // —— 第一步 · 简单模式 simple mode ——
    ['第一步', 'Step 1'],
    ['第二步', 'Step 2'],
    ['第三步', 'Step 3'],
    ['第四步', 'Step 4'],
    ['今天的营业', "Today's sales"],
    ['今天上班的人', 'Staff on shift today'],
    ['每人实拿', 'Take-home per person'],
    ['尚未存档', 'Not saved yet'],
    ['存到历史纪录', 'Save to history'],
    ['存到历史记录', 'Save to history'],
    ['保存到历史记录', 'Save to history'],
    ['存档后，今天的数字会清空，名单会自动带入给下一班。', "After saving, today's numbers are cleared and the staff list carries over to the next shift."],
    ['存档', 'Save'],
    ['服务费就是今天要分的钱。请直接填收银报表上的「服务费总额」。', 'The service charge is the money to split today. Enter the "service charge total" from the cash report directly.'],
    ['今天要分的服务费', 'Service charge to split today'],
    ['更多选项', 'More options'],
    ['我已对照收银报表核对上方数字。', 'I have checked the numbers above against the cash report.'],
    ['我已对照 EOD 报表核对上方每一个数字。', 'I have checked every number above against the EOD report.'],
    ['收银报表照片', 'Cash report photo'],
    ['今天不上班', 'Not on shift today'],
    ['今天没有上班', 'Not working today'],
    ['今天上班', 'On shift today'],
    ['今天工时', 'Hours today'],
    ['今天占比', "Today's share"],
    ['固定比例', 'fixed rate'],
    ['还没有员工。请点击「+ 新增员工」。', 'No staff yet. Click "+ New staff card".'],
    ['份额合计', 'Share total'],
    ['百分比只作为比例使用，合计是多少都可以，不会阻挡计算。', 'Percentages are used only as ratios. Any total is fine and never blocks the calculation.'],
    ['百分比只作为比例使用，不会阻挡计算。', 'Percentages are used only as ratios and never block the calculation.'],
    ['归店家（保留）', 'Kept by house'],
    ['请先处理', 'Please fix first'],
    ['默认所有人都没上班。请在下面点「今天上班」选出今天的人，也可以点「编辑」修改名字与角色。',
      'By default nobody is on shift. Tap "On shift today" below to pick today\'s staff. You can also tap "Edit" to change names and roles.'],
    ['载入上一班名单', "Load last shift's list"],
    ['新增员工卡', 'New staff card'],
    ['新增员工', 'New staff card'],
    ['新增扣款', 'Add deduction'],
    ['新增错误扣款', 'Add deduction for error'],
    ['新增角色', 'Add role'],
    ['新角色名称', 'New role name'],
    ['扣多少', 'How much'],
    ['或自己输入', 'Or type your own'],
    ['为什么扣', 'Why'],
    ['这笔钱去哪里', 'Where does this money go'],
    ['给其他上班的人', 'To other staff on shift'],
    ['给其他人', 'To others'],
    ['「给其他上班的人」会归到当班其他人身上；「店家留下」由餐厅保留，不会给员工。',
      'Money "to other staff on shift" goes to the others on shift. "Kept by the house" stays with the restaurant and is not paid to staff.'],
    ['确定扣款', 'Confirm deduction'],
    ['还不能分钱，请先处理', 'Cannot split money yet, please fix first'],
    ['可以点「← 上一步」回去修改。', 'You can tap "← Back" to go back and change it.'],
    ['上一步', 'Back'],
    ['下一步', 'Next'],
    ['扣款超过 50%，我确认无误。', 'Deductions over 50%, I confirm this is correct.'],
    ['扣款超过 50%', 'Deductions over 50%'],
    ['我确认此金额正确。', 'I confirm this amount is correct.'],
    ['我确认无误。', 'I confirm this is correct.'],
    ['应得', 'Earned'],
    ['别人扣的钱分给你', "Shared to you from others' deductions"],
    ['从他人扣款重新分配', "Redistributed from others' deductions"],
    ['从他人扣款', "from others' deductions"],
    ['重新分配给其他员工', 'Redistributed to other staff'],
    ['重新分配', 'Redistributed'],
    ['无错误扣款', 'No error deductions'],
    ['＋ 扣款', '+ Deduction'],
    ['+ 新增错误扣款', '+ Add deduction for error'],
    ['＋ 新增员工卡', '+ New staff card'],
    ['＋ 新增员工', '+ New staff card'],
    ['＋ 新增', '+ New'],
    ['+ 新增员工卡', '+ New staff card'],
    ['+ 新增', '+ New'],
    ['服务费（今天要分的钱）', 'Service charge (money to split today)'],
    ['还有问题，请先回到前面的步骤修正。', 'There are still issues, please go back to earlier steps to fix them.'],
    ['尚无员工卡', 'No staff cards yet'],
    ['今天还没有挑选员工。请从「全部员工」加入。', 'No one is picked for today yet. Add from "All staff".'],
    ['请从「全部员工」加入', 'Add from "All staff"'],
    ['全部员工（资料库）', 'All staff (library)'],
    ['全部员工', 'All staff'],
    ['员工卡会自动保存在此浏览器中。每班请在下方挑选当天上班的人员。从今日班次移出不会删除员工卡。',
      "Staff cards are saved automatically in this browser. Pick each day's staff below. Removing someone from today's shift does not delete their card."],
    ['从今日移出（员工卡保留在资料库）', 'Remove from today (card stays in library)'],
    ['从今日班次移出', 'Remove from today\'s shift'],
    ['加入今日班次', "Add to today's shift"],
    ['今日已加入', 'Added today'],
    ['今日班次', "Today's shift"],
    ['今日', 'today'],
    ['标准化为 100%', 'Normalize to 100%'],
    ['设为停用', 'Set inactive'],
    ['设为启用', 'Set active'],
    ['使用中', 'In use'],
    ['班次资料', 'Shift details'],
    ['EOD 报表服务费总额', 'EOD report service charge total'],
    ['本班服务费池', 'Service charge pool this shift'],
    ['本班服务费池：', 'Service charge pool this shift: '],
    ['直接使用上方输入的服务费总额，不做其他核对', 'Uses the service charge total entered above directly, with no other checks'],
    ['EOD 报表：照片或粘贴', 'EOD report: photo or paste'],
    ['上传 EOD 照片', 'Upload EOD photo'],
    ['EOD 照片', 'EOD photo'],
    ['尚未接入 OCR，照片仅供参考。请在下方粘贴 EOD 文字或直接输入数字，并核对。',
      'OCR is not connected yet, so photos are for reference only. Paste the EOD text below or type the numbers directly, then check them.'],
    ['从粘贴文字填入', 'Fill from pasted text'],
    ['找不到「净销售额」或「服务费」的行，请直接输入数字。', 'No "Net sales" or "Service charge" line found, please type the numbers directly.'],
    ['已由粘贴文字填入，请逐一核对，并勾选核对框。', 'Filled from pasted text. Check each number and tick the checkbox.'],
    ['分配模式', 'Allocation mode'],
    ['每位员工直接使用员工卡或本班的百分比。', "Each person uses their card percentage or this shift's percentage directly."],
    ['先依角色占池比例分配，再依角色内的工时分配。', 'Split first by role share of the pool, then by hours within each role.'],
    ['角色会显示在每张员工卡上。占池比例只在模式 B 使用。', 'Roles appear on each staff card. Pool share is only used in Mode B.'],
    ['占池比例', 'Pool share'],
    ['计算前请先确认', 'Please confirm before calculating'],
    ['已就绪。请确认数字后计算，即可看到每位员工的分配。', "Ready. Confirm the numbers, then calculate to see each person's split."],
    ['确认并计算', 'Confirm and calculate'],
    ['本班结果', "This shift's results"],
    ['本班使用的角色比例', 'Role shares used this shift'],
    ['尚未计算', 'Not calculated yet'],
    ['请到「新班次」或「员工卡」修正后，再回到此页。', 'Fix this on "New shift" or "Staff cards", then come back to this page.'],
    ['请先修正「计算前请先确认」中列出的项目。', 'Please fix the items listed under "Please confirm before calculating" first.'],
    ['请先修正结果中的问题，再保存。', 'Please fix the issues in the results before saving.'],
    ['请先完成计算（无错误）再导出。', 'Please finish the calculation (no errors) before exporting.'],
    ['请先填写服务费总额。', 'Please enter the service charge total first.'],
    ['请至少加入一位上班的人。', 'Please add at least one person on shift.'],
    ['已切换为简单模式（直接占比）。', 'Switched to simple mode (direct percentages).'],
    ['已保存至历史记录。今日班次已重置，本班扣款已清空。', "Saved to history. Today's shift has been reset and this shift's deductions cleared."],
    ['已有', 'There is already a saved record for '],
    ['的保存记录。仍要再保存一笔吗？', '. Save another one anyway?'],
    ['仍然保存', 'Save anyway'],
    ['扣款百分比需介于 0 到 100 之间。', 'Deduction % must be between 0 and 100.'],
    ['该员工扣款合计超过 50%，请在其员工卡上勾选确认。', "This person's deductions total over 50%. Tick the confirmation on their card."],
    ['扣款合计超过 100%。', 'Deductions total over 100%.'],
    ['超过 50%', 'over 50%'],
    ['请在该员工卡上勾选确认', 'Tick the confirmation on this staff card'],
    ['每笔扣款的百分比需介于 0 到 100 之间。', 'Each deduction % must be between 0 and 100.'],
    ['请至少在今日班次中加入一位启用中的员工。', "Add at least one active staff member to today's shift."],
    ['请为今天上班的员工设定大于 0 的份额百分比。', 'Set a share percentage above 0 for each person on shift today.'],
    ['没有其他员工可以接收「送回池」的金额。请选择「归店家」，或增加员工。', 'No other staff can receive the "Back to pool" amount. Choose "Kept by house" or add staff.'],
    ['内部核对失败：实发金额加上店家保留金额不等于服务费池，本次未保存。', 'Internal check failed: take-home plus house kept does not equal the service charge pool, so this was not saved.'],
    ['请对照 EOD 报表核对每个数字，并在「新班次」勾选核对框。', 'Check every number against the EOD report and tick the checkbox under "New shift".'],
    ['请输入 EOD 报表的服务费总额。', 'Please enter the service charge total from the EOD report.'],
    ['净销售额格式不正确，可留空。', 'Net sales format is not valid, leave blank if unknown.'],
    ['额外自愿小费不可为负数。', 'Extra voluntary tips cannot be negative.'],
    ['已停用，本班不计算。', 'is inactive and is not counted this shift.'],
    ['请先在「新班次」完成数字', 'Please finish the numbers on "New shift"'],
    ['没有可载入的上一班名单。', 'No previous shift list to load.'],
    ['要用上一班的', 'Use the '],
    ['位员工替换今日挑选名单吗？', ' staff from the last shift to replace today\'s list?'],
    ['今日已挑选者的工时与扣款会被清空。', 'Hours and deductions of those already picked today will be cleared.'],
    ['替换名单', 'Replace list'],
    ['没有可标准化的内容。', 'Nothing to normalize.'],
    ['已将本班百分比按比例调整为合计 100%，员工卡百分比未改变。', "This shift's percentages were scaled to total 100%. Card percentages were not changed."],
    ['已删除本设备上的员工卡与历史记录。', 'Staff cards and history on this device were deleted.'],
    ['删除员工卡', 'Delete staff card'],
    ['确定从资料库删除', 'Delete from the library: '],
    ['吗？也会从今日班次移除。历史记录会保留自己的副本。', '? It will also be removed from today\'s shift. History keeps its own copy.'],
    ['要从资料库和今日班次移除', "Remove from the library and today's shift"],
    ['张示例员工卡吗？', ' sample staff cards? '],
    ['真实员工卡不受影响。', 'Real staff cards are not affected.'],
    ['删除示例', 'Delete samples'],
    ['请输入全名。', 'Please enter a full name.'],
    ['请从列表中选择角色。', 'Please choose a role from the list.'],
    ['基本比例必须是 0 到 100 之间的数字。', 'Base share must be a number between 0 and 100.'],
    ['请先输入角色名称。', 'Please enter a role name first.'],
    ['此角色已存在。', 'This role already exists.'],
    ['请先将此角色的员工卡移到其他角色。', 'Move the staff cards of this role to another role first.'],
    ['全名', 'Full name'],
    ['基本占池比例', 'Base pool share'],
    ['启用（停用的卡会保存，但不参与计算）', 'Active (inactive cards are kept but not counted)'],
    ['姓名与角色会一起显示，方便区分同名员工。', 'Name and role are shown together to tell apart staff with the same name.'],
    ['保存员工卡', 'Save staff card'],
    ['编辑员工卡', 'Edit staff card'],
    ['设为', 'Set '],
    ['停用', 'inactive'],
    ['启用', 'active'],
    ['没有', 'no'],
    ['没有任何', 'no'],
    ['可以', 'can'],
    ['请先', 'Please first '],
    ['上班', 'on shift'],
    ['员工卡', 'Staff cards'],
    ['下一班', 'next shift'],
    ['名单', 'list'],

    // —— 第三步 / 第四步 / 结果 ——
    ['还不能分钱', 'Cannot split money yet'],
    ['服务费（今天要分的钱）', 'Service charge (money to split today)'],
    ['实拿合计', 'Take-home total'],
    ['员工实发合计', 'Staff take-home total'],
    ['实发合计', 'Take-home total'],
    ['错误扣款合计', 'Error deductions total'],
    ['毛额合计', 'Gross total'],
    ['服务费池', 'Service charge pool'],
    ['额外小费另外', 'Extra tips separately'],
    ['别人扣的钱', "others' deductions"],
    ['扣款超过', 'deductions over'],
    ['保存于', 'Saved on '],
    ['过去的班次仅供查看。', 'Past shifts are view-only.'],
    ['已保存班次', 'Saved shift'],
    ['返回历史列表', 'Back to history list'],
    ['尚无保存的班次。计算后保存，即可在此查看。', 'No saved shifts yet. Calculate and save to see them here.'],
    ['点击任一列可查看完整明细。', 'Tap any row to see the full details.'],
    ['点击', 'Tap '],
    ['可查看', 'to view'],
    ['完整明细', 'full details'],
    ['未填', 'not entered'],
    ['占池比例', 'Share of pool'],
    ['· 送回池', '· Back to pool'],
    ['· 归店家', '· Kept by house'],
    ['· 已发放', '· paid'],
    ['在此查看', 'to see them here'],
    ['精准到分相符', 'matches to the cent'],
    ['精准', 'exact'],
    ['额外小费', 'Extra tips'],
    ['每笔', 'each '],
    ['扣款合计', 'Deductions total'],
    ['对账', 'Reconciliation'],
    ['小池', 'pool'],

    // —— 第 1 画面 新班次 / 员工卡 / 角色 ——
    ['新增角色', 'Add role'],
    ['使用中', 'In use'],
    ['删除角色', 'Delete role'],
    ['角色名称', 'role name'],
    ['数字', 'numbers'],
    ['EOD 报表', 'EOD report'],
    ['EOD', 'EOD'],
    ['照片', 'Photo'],
    ['粘贴文字', 'pasted text'],
    ['粘贴', 'paste'],
    ['核对框', 'checkbox'],
    ['核对', 'check'],
    ['确认', 'confirm'],
    ['改动', 'change'],
    ['模式 A（预设）：', 'Mode A (default): '],
    ['每位员工', 'Each person'],
    ['依角色占池比例分配', 'split by role share of the pool'],
    ['再依角色内的工时分配', 'then by hours within each role'],
    ['先依', 'First, '],
    ['再依', 'then '],
    ['分配', 'allocation'],
    ['角色', 'Role'],
    ['占池', 'pool'],
    ['报表', 'report'],
    ['收银', 'cash'],
    ['服务费总额', 'Service charge total'],
    ['本班 %', 'This shift %'],
    ['卡片 %', 'Card %'],
    ['本班工时', 'Hours this shift'],
    ['本班', 'this shift'],
    ['班次', 'Shift'],
    ['扣款 %', 'Deduction %'],
    ['扣款%', 'Deduction %'],
    ['扣款', 'Deduction'],
    ['送回池（与其他上班员工分摊）', 'Back to pool (shared with other staff on shift)'],
    ['全部', 'all'],

    // —— 历史与明细 history and breakdown ——
    ['历史记录（', 'History ('],
    ['人员', 'staff'],
    ['保留', 'kept'],
    ['小时', 'hours'],
    ['日期 · 班次', 'Date · shift'],
    ['额外小费（另计）', 'Extra tips (paid separately)'],
    ['占池比例', 'Share of pool'],
    ['员工', 'staff'],
    ['服务费', 'Service charge'],

    // —— CSV 与备份 · 弹窗 ——
    ['CSV（本次计算）', 'CSV (this calculation)'],
    ['备份（JSON）', 'Backup (JSON)'],
    ['备份已导入。', 'Backup imported.'],
    ['无法读取：不是有效的 JSON 文件。', 'Could not read: not a valid JSON file.'],
    ['这不像韶山印象的备份文件。', 'This does not look like a Hunan Impression backup file.'],
    ['要用此备份取代目前的资料库与历史记录吗？此操作无法复原。', 'Replace the current library and history with this backup? This cannot be undone.'],
    ['取代资料', 'Replace data'],
    ['照片已载入。尚未接入 OCR，请输入或粘贴数字并核对。', 'Photo loaded. OCR is not connected yet, please type or paste the numbers and check them.'],
    ['照片超过 5 MB，请换一张较小的照片。', 'The photo is over 5 MB, please use a smaller photo.'],
    ['无法读取这张照片，请换一张或手动输入。', 'Could not read this photo, please choose another or type the numbers.'],
    ['请先选择照片或粘贴报表文字。', 'Please choose a photo or paste the report text first.'],
    ['AI 暂时无法读取，请手动输入数字。', 'AI cannot read this right now, please type the numbers by hand.'],
    ['AI 读取结果为草稿，请核对并修改后再计算。', 'The AI reading is a draft. Please check and edit it before calculating.'],
    ['已读取，请核对下方数字。', 'Read. Please check the numbers below.'],
    ['无法辨识的栏位', 'Fields that could not be read'],
    ['无法辨识', 'Could not read'],
    ['请手动输入', 'please type them in'],
    ['用 AI 读取收银报表（草稿）', 'Read cash report with AI (draft)'],
    ['上传报表照片，或粘贴报表文字。AI 只会填入草稿，必须由你核对后才能计算。不想用 AI 也可以直接手动输入。',
      'Upload a report photo or paste the report text. AI only fills in a draft, and you must check it before calculating. You can also type the numbers by hand without AI.'],
    ['选择报表照片', 'Choose report photo'],
    ['尚未选择照片', 'No photo chosen yet'],
    ['报表照片预览', 'Report photo preview'],
    ['或把报表文字贴在这里', 'Or paste the report text here'],
    ['读取中…', 'Reading…'],
    ['用 AI 读取', 'Read with AI'],
    ['删除本设备上的资料', 'Delete data on this device'],
    ['删除数据库中我的使用记录', 'Delete my usage records in the database'],
    ['确定删除数据库中属于你这个浏览器的使用记录吗？此操作无法复原。', 'Delete the usage records in the database that belong to this browser? This cannot be undone.'],
    ['确定删除本设备上的员工卡与历史记录吗？此操作无法复原。', 'Delete the staff cards and history on this device? This cannot be undone.'],
    ['删除失败，请稍后再试。', 'Delete failed, please try again later.'],
    ['笔你的使用记录。', ' of your usage records.'],
    ['已删除', 'Deleted '],
    ['已存到本机历史，但服务器存档失败。', "Saved to this device's history, but saving to the server failed."],
    ['无法读取记录，请稍后再试。', 'Could not load records, please try again later.'],

    // —— 记录页 records page ——
    ['每一次 AI 读取都会保存在这里（时间、方式、状态、AI 数字、确认后的数字）。',
      'Every AI reading is saved here (time, method, status, AI numbers, confirmed numbers).'],
    ['标有「示例（虚构）」的是假资料，只用来示范，不是真实营业数字。',
      'Entries marked "Sample (fictional)" are fake data for demonstration only, not real sales numbers.'],
    ['示例（虚构）', 'Sample (fictional)'],
    ['时间', 'Time'],
    ['方式', 'Method'],
    ['状态', 'Status'],
    ['AI 读取的数字', 'Numbers read by AI'],
    ['确认后的数字', 'Confirmed numbers'],
    ['载入中', 'Loading'],
    ['上一页', 'Previous'],
    ['下一页', 'Next'],
    ['达到上限', 'Limit reached'],
    ['成功', 'OK'],
    ['失败', 'Failed'],
    ['照片', 'Photo'],
    ['文字', 'Text'],
    ['日期未知', 'Date unknown'],
    ['班次未知', 'Shift unknown'],
    ['来源', 'Source'],
    ['还没有记录。', 'No records yet.'],
    ['第 ', 'Page '],
    [' 页，共 ', ', '],
    [' 笔', ' records'],
    ['记录页 · 韶山印象', 'Records · Hunan Impression'],

    // —— AI 模块 ai.js ——
    ['AI 暂时', 'AI '],
    ['服务费', 'Service charge']
  ];

  // 去除重复，并依长度由长到短排序，确保长词组先替换。
  // De-duplicate and sort longest first so longer phrases win.
  var seen = {};
  var TABLE = PAIRS.filter(function (p) {
    if (seen[p[0]]) return false;
    seen[p[0]] = true;
    return true;
  }).sort(function (a, b) { return b[0].length - a[0].length; });

  var CJK = /[㐀-鿿＀-￯　-〿]/;

  function readPref(key, allowed, fallback) {
    try {
      var v = localStorage.getItem(key);
      return allowed.indexOf(v) >= 0 ? v : fallback;
    } catch (e) { return fallback; }
  }
  function writePref(key, v) {
    try { localStorage.setItem(key, v); } catch (e) { /* 忽略 ignore */ }
  }

  var lang = readPref(LANG_KEY, ['zh', 'en'], 'zh');
  // 外观固定为玻璃。旧的「平面」设定会被忽略并清除。
  // The look is always glass. Any saved flat preference is ignored and cleared.
  var look = 'glass';
  try { localStorage.removeItem(LOOK_KEY); } catch (e) { /* 忽略 ignore */ }
  var titles = null;

  // 翻译一段文字。中文模式不替换（但函数仍可安全调用）。
  // Translate one string. Safe to call in any mode.
  function translate(s) {
    if (typeof s !== 'string' || !CJK.test(s)) return s;
    var out = s;
    for (var i = 0; i < TABLE.length; i++) {
      var zh = TABLE[i][0];
      if (out.indexOf(zh) >= 0) out = out.split(zh).join(TABLE[i][1]);
    }
    return out;
  }

  // 保存每个节点的原始中文，切换回中文时可还原。
  // Keep each node's original Chinese so switching back restores it exactly.
  var ORIG_TEXT = new WeakMap();
  var ORIG_ATTR = new WeakMap();
  var ATTRS = ['placeholder', 'title', 'alt', 'aria-label'];
  var SKIP_CHILDREN = { TEXTAREA: 1, PRE: 1, SCRIPT: 1, STYLE: 1 };

  function walk(node, en) {
    if (node.nodeType === 3) {
      var orig = ORIG_TEXT.get(node);
      if (orig === undefined) { orig = node.nodeValue; ORIG_TEXT.set(node, orig); }
      var next = en ? translate(orig) : orig;
      if (node.nodeValue !== next) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1) return;
    var map = ORIG_ATTR.get(node);
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!node.hasAttribute(a)) continue;
      if (!map) { map = {}; ORIG_ATTR.set(node, map); }
      if (map[a] === undefined) map[a] = node.getAttribute(a);
      var v = en ? translate(map[a]) : map[a];
      if (node.getAttribute(a) !== v) node.setAttribute(a, v);
    }
    if (SKIP_CHILDREN[node.nodeName]) return;
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c, en);
  }

  var api = {
    // 目前语言 'zh' 或 'en' · current language
    getLang: function () { return lang; },
    setLang: function (l) { lang = l === 'en' ? 'en' : 'zh'; writePref(LANG_KEY, lang); },
    getLook: function () { return 'glass'; },
    t: function (s) { return lang === 'en' ? translate(s) : s; },
    // 页面标题（zh, en）· page titles
    setTitles: function (t) { titles = t; },
    // 套用语言与外观到整个页面或指定区域。
    // Apply language and look to the page or to a given root.
    apply: function (scope) {
      var en = lang === 'en';
      var html = document.documentElement;
      html.lang = en ? 'en' : 'zh-CN';
      html.classList.toggle('lang-en', en);
      html.classList.add('look-glass');
      if (titles) document.title = en ? titles.en : titles.zh;
      walk(scope || document.body, en);
    },
    // 只用于测试：列出对照表 · exposed for tests
    _table: TABLE
  };

  root.HILang = api;
})(window);
