// SPDX-FileCopyrightText: 2025 Weibo, Inc.
//
// SPDX-License-Identifier: Apache-2.0

package ai.meowcode.jetbrains.ipc.proxy.interfaces

import ai.meowcode.jetbrains.editor.DocumentsAndEditorsDelta

interface ExtHostDocumentsAndEditorsProxy {
    fun acceptDocumentsAndEditorsDelta(d: DocumentsAndEditorsDelta)
}
