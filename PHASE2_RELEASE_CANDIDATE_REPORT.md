# 发布候选与回滚

BLOCKED。Phase 2A 仍有验收缺口，未打可部署包。Phase 2B 独立评估。起始 b559decfc1a81173131424a6c6ef674090c833bf，生产基线 f10027ba9539fb26668f4dd6688e31ad817772b1。候选提交见 git log -1 --format=%H -- PHASE2_RELEASE_CANDIDATE_REPORT.md。本轮禁止推送、合并主分支和部署。完整 PASS 后经单独明确授权发布，若回滚则 revert 发布提交、运行构建并按原部署流程验证 303 个 canonical URL 和上线产物。既有两份报告与三个辅助脚本保留。
