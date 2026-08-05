package io.infra.market.vertx.extensions

import io.vertx.ext.web.RoutingContext

/**
 * RoutingContext 空安全扩展
 *
 * Vert.x 中 pathParam / asJsonObject / get 均标注 @Nullable，
 * 统一在此做判空，避免 Router 层出现可空告警。
 */

/**
 * 获取并校验路径中的 Long 参数
 */
fun RoutingContext.requirePathLong(name: String, errorMessage: String): Long {
    return pathParam(name)?.toLongOrNull()
        ?: throw IllegalArgumentException(errorMessage)
}

/**
 * 获取当前登录用户 ID（由 AuthMiddleware 写入）
 */
fun RoutingContext.requireUid(): Long {
    return get<Long>("uid")
        ?: throw IllegalArgumentException("用户未登录")
}

/**
 * 将请求体 JSON 转为 Kotlin 数据类，请求体为空时抛出业务异常
 */
inline fun <reified T> RoutingContext.bodyAs(validate: Boolean = false): T {
    val body = body().asJsonObject()
        ?: throw IllegalArgumentException("请求体不能为空")
    return body.mapTo(validate)
}
