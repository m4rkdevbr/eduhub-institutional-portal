-- AlterTable
ALTER TABLE "tabelaUsuarios" ADD COLUMN "resetSenhaTokenHash" TEXT;
ALTER TABLE "tabelaUsuarios" ADD COLUMN "resetSenhaExpira" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "tabelaUsuarios_resetSenhaTokenHash_idx" ON "tabelaUsuarios"("resetSenhaTokenHash");
