"""Empacota os fontes para Linux sem dependencias Python externas.

Execute com Python 3: python scripts/package-hostinger.py [nome-do-pacote.zip].
O arquivo de destino deve ser novo para evitar substituir pacotes existentes.
"""

import argparse
from pathlib import Path
import stat
import time
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SOURCE_PATHS = (
    "src", "public", "types", "docs/hostinger.md",
    "scripts/package-hostinger.py", "package.json", "package-lock.json",
    "next.config.ts", "next-env.d.ts", "tsconfig.json",
    "postcss.config.mjs", "eslint.config.mjs", "components.json",
)


def collect_sources():
    """Seleciona fontes e todos os diretorios pais, inclusive os grupos de rotas."""
    sources = set()
    for relative_path in SOURCE_PATHS:
        source = PROJECT_ROOT / relative_path
        if not source.exists():
            raise FileNotFoundError(f"Fonte obrigatoria ausente: {source}")
        sources.add(source)
        if source.is_dir():
            sources.update(source.rglob("*"))
        sources.update(parent for parent in source.parents if parent != PROJECT_ROOT
                       and PROJECT_ROOT in parent.parents)
    return sorted(sources, key=lambda path: path.relative_to(PROJECT_ROOT).as_posix())


def create_package(destination):
    """Grava nomes POSIX e permissoes Unix: diretorios 755 e arquivos 644.

    A identificacao Unix (create_system=3) faz o extrator interpretar corretamente
    external_attr. O bit de execucao das pastas permite atravessa-las no Linux.
    """
    sources = collect_sources()
    with ZipFile(destination, "x", compression=ZIP_DEFLATED) as archive:
        for source in sources:
            if source.is_symlink():
                raise ValueError(f"Link simbolico nao suportado: {source}")
            is_directory = source.is_dir()
            name = source.relative_to(PROJECT_ROOT).as_posix()
            if is_directory:
                name += "/"
            entry = ZipInfo(name, time.localtime(source.stat().st_mtime)[:6])
            entry.create_system = 3
            mode = (stat.S_IFDIR | 0o755) if is_directory else (stat.S_IFREG | 0o644)
            entry.external_attr = (mode << 16) | (0x10 if is_directory else 0)
            archive.writestr(entry, b"" if is_directory else source.read_bytes(),
                             compress_type=ZIP_DEFLATED, compresslevel=9)
    print(f"Pacote criado: {destination} ({destination.stat().st_size} bytes)")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", default="neptus-hostinger-linux.zip")
    arguments = parser.parse_args()
    create_package(Path(arguments.output).resolve())
