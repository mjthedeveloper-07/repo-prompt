interface TreeNode {
  children: Map<string, TreeNode>;
  isFile: boolean;
}

function createNode(): TreeNode {
  return {
    children: new Map(),
    isFile: false
  };
}

export function buildFileTree(paths: string[]): string {
  const root = createNode();

  for (const filePath of [...paths].sort()) {
    const parts = filePath.split('/').filter(Boolean);
    let current = root;

    for (const part of parts) {
      let child = current.children.get(part);
      if (!child) {
        child = createNode();
        current.children.set(part, child);
      }
      current = child;
    }

    current.isFile = true;
  }

  const lines: string[] = ['.'];
  appendChildren(root, '', lines);
  return lines.join('\n');
}

function appendChildren(node: TreeNode, prefix: string, lines: string[]): void {
  const entries = [...node.children.entries()].sort(([aName, a], [bName, b]) => {
    if (a.isFile !== b.isFile) {
      return a.isFile ? 1 : -1;
    }
    return aName.localeCompare(bName);
  });

  entries.forEach(([name, child], index) => {
    const isLast = index === entries.length - 1;
    const branch = isLast ? '└── ' : '├── ';
    lines.push(`${prefix}${branch}${name}`);

    if (child.children.size > 0) {
      appendChildren(child, `${prefix}${isLast ? '    ' : '│   '}`, lines);
    }
  });
}
