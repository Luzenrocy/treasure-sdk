# SDK 优化待办

## 私有存储的存在性与枚举能力

- 状态：已完成
- 优先级：中

### 背景

SDK 与宿主现已提供 `exists` 与 `list` 类型化接口、对应 operation、路径校验、命名空间隔离和能力协商。

### 目标

为插件私有存储提供不暴露绝对路径的只读查询能力：

```ts
storage.exists(key: string): Promise<Result<boolean>>
storage.list(input?: { prefix?: string }): Promise<Result<StorageEntry[]>>

type StorageEntry = {
  key: string
  size?: number
  updatedAt?: number
}
```

### 契约与安全边界

- `key` 与 `prefix` 沿用现有私有存储的相对路径校验，禁止绝对路径与越界路径。
- `exists` 仅在文件不存在时返回 `{ ok: true, value: false }`；权限、I/O、校验或宿主错误必须保留为 `{ ok: false, error }`，不得伪装成“不存在”。
- `list` 只返回当前插件命名空间内的相对 key 和有限元数据，不返回内容、绝对路径或其他插件的数据；结果按 key 稳定排序。
- 在桥接协议中增加 `storage.exists`、`storage.list` operation，并通过能力协商让旧宿主明确返回 `UNSUPPORTED`。

### 实施范围

1. [x] 在 SDK client、storage facade、类型导出与 API 参考中增加接口和 `StorageEntry`。
2. [x] 在桥接协议中定义 operation、返回结构、键校验和错误映射要求。
3. [x] 在 Treasure 宿主实现插件私有目录的安全 `exists` / `list` 操作。
4. [x] 补充 SDK 与宿主 contract tests：不存在、空前缀、嵌套前缀、非法路径、权限失败和旧宿主不支持。
5. [x] 将 Google Authenticator 的首次保险库初始化迁移到 `storage.exists('vault/v1.json')`，不再依赖读取探测。

### 验收标准

- 新插件可在不读取文件内容的情况下可靠判断私有文件是否存在。
- 宿主错误不会被错误地解释为文件不存在。
- 旧宿主下调用返回可处理的 `UNSUPPORTED`，不破坏既有 `read` / `write` / `remove` 行为。
