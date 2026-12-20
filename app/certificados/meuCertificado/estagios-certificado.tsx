"use client";
// Desenho do certificado (frente, só imagem, verso) e a geração do PDF por captura (html2canvas + pdf-lib).
// Usado pela página do aluno (meuCertificado) e pela página de lote (ZIP do painel): os dois saem idênticos.

import React from "react";
import html2canvas from "html2canvas";
import { PDFDocument } from "pdf-lib";
import { ICertificateWithEventIdPopulate } from "@/app/lib/models/CertificateModel";
import { libSourceSerif4 } from "@/public/fonts/lib/libSourceSerif4";

export const CERTIFICATE_WIDTH = 2000;
export const CERTIFICATE_HEIGHT = 1414;

export type StageProps = {
  stageId?: string;
  imageSrc: string;
  alt: string;
  onAssetLoad?: () => void;
  onAssetError?: () => void;
};

export function StandardFrontStage({ stageId, imageSrc, alt, onAssetLoad, onAssetError, data }: StageProps & { data: ICertificateWithEventIdPopulate }) {
  const hasStructuredText = Boolean(data.frontBottomText && data.frontTopperText);

  if (!hasStructuredText) {
    return (
      <div id={stageId} className="relative bg-white" style={{ width: `${CERTIFICATE_WIDTH}px`, height: `${CERTIFICATE_HEIGHT}px` }}>
        <img
          src={imageSrc}
          alt={alt}
          className="h-full w-full object-fill"
          draggable={false}
          onLoad={onAssetLoad}
          onError={onAssetError}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center font-bold">
          <div className="w-[70%]">
            <div className="relative mb-[115px] flex w-full flex-col items-center justify-center space-y-5">
              <p style={{ ...libSourceSerif4.style, fontWeight: "400" }}>{data.ownerName}</p>
              <br />
              <p className="font-thin">Codigo de verificacao: {String(data._id)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id={stageId} className="relative bg-white" style={{ width: `${CERTIFICATE_WIDTH}px`, height: `${CERTIFICATE_HEIGHT}px` }}>
      <img
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-fill"
        draggable={false}
        onLoad={onAssetLoad}
        onError={onAssetError}
      />
      <div className="absolute left-[-125px] top-[350px] flex items-center justify-center">
        <div className="w-[85%]">
          <div className="flex flex-col items-center justify-center space-y-5 font-bold">
            <div className="relative flex w-full flex-col items-center justify-center space-y-5" style={{ ...data.eventId.styleContainer }}>
              <p style={{ ...libSourceSerif4.style, ...data.eventId.styleFrontTopperText }}>{data.frontTopperText ?? ""}</p>
              <p style={{ ...libSourceSerif4.style, ...data.eventId.styleNameText }}>{data.ownerName.toUpperCase()}</p>
              <p className="font-light text-2xl">Codigo de verificacao: {String(data._id)}</p>
              <p className="whitespace-pre-line" style={{ ...libSourceSerif4.style, ...data.eventId.styleFrontBottomText, whiteSpace: "pre-wrap" }}>
                {(data.frontBottomText ?? "")
                  .replace(/\\n/g, "\n")
                  .split("\n")
                  .map((line, index) => (
                    <React.Fragment key={`${String(data._id)}-${index}`}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ImageOnlyStage({ stageId, imageSrc, alt, onAssetLoad, onAssetError }: StageProps) {
  return (
    <div id={stageId} className="relative bg-white" style={{ width: `${CERTIFICATE_WIDTH}px`, height: `${CERTIFICATE_HEIGHT}px` }}>
      <img
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-fill"
        draggable={false}
        onLoad={onAssetLoad}
        onError={onAssetError}
      />
    </div>
  );
}

export function VerseStage({
  stageId,
  imageSrc,
  alt,
  onAssetLoad,
  onAssetError,
  data,
}: StageProps & { data: ICertificateWithEventIdPopulate }) {
  return (
    <div id={stageId} className="relative bg-white" style={{ width: `${CERTIFICATE_WIDTH}px`, height: `${CERTIFICATE_HEIGHT}px` }}>
      <img
        src={imageSrc}
        alt={alt}
        className="h-full w-full object-fill"
        draggable={false}
        onLoad={onAssetLoad}
        onError={onAssetError}
      />
      <div className="absolute inset-0 flex flex-col items-center justify-center font-bold">
        <table style={{ ...data.eventId.styleContainerVerse?.containerStyle, ...data.eventId.styleContainerVerse?.headerStyle }}>
          <thead>
            <tr>
              {data.verse?.headers?.map((header, index) => (
                <th key={`${header}-${index}`} className="" style={{ ...data.eventId.styleContainerVerse?.headerStyle }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.verse?.rows?.map((row, rowIndex, allRows) => (
              <tr key={`row-${rowIndex}`}>
                {row.map((cell, cellIndex) => {
                  // Lógica de MERGE para a PRIMEIRA COLUNA (cellIndex === 0)
                  if (cellIndex === 0) {
                    // 1. Se for igual à linha anterior, ignora (já foi mesclado pela célula acima)
                    const isDuplicateWithPrevious = rowIndex > 0 && allRows[rowIndex - 1][0] === cell;
                    if (isDuplicateWithPrevious) {
                      return null;
                    }

                    // 2. Conta quantas linhas consecutivas para baixo têm o mesmo valor
                    let rowSpan = 1;
                    for (let i = rowIndex + 1; i < allRows.length; i++) {
                      if (allRows[i][0] === cell) {
                        rowSpan++;
                      } else {
                        break; // Para assim que encontrar um nome diferente
                      }
                    }

                    return (
                      <td
                        key={`cell-${rowIndex}-${cellIndex}`}
                        rowSpan={rowSpan}
                        style={{
                          textAlign: "center",
                          verticalAlign: "middle", // Garante que o texto mesclado fique centralizado na altura
                          ...libSourceSerif4.style,
                          ...data.eventId.styleContainerVerse?.rowsStyle,
                        }}
                      >
                        {cell}
                      </td>
                    );
                  }

                  // Renderização normal para as OUTRAS COLUNAS (cellIndex > 0)
                  return (
                    <td
                      key={`cell-${rowIndex}-${cellIndex}`}
                      style={{
                        ...data.eventId.styleContainerVerse?.rowsStyle,
                        ...(cellIndex === 1 && cell.toLowerCase() != "total" ? { textAlign: "start" } : { textAlign: "center" }),
                        ...libSourceSerif4.style,
                      }}
                    >
                      {cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div >
  );
}


// PDF igual ao botão "Baixar" do aluno: captura a frente (e o verso, se houver) e monta uma página por imagem.
export async function pdfDosEstagios(frontElement: HTMLElement, verseElement?: HTMLElement | null) {
  const captureScale = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
  const frontCanvas = await html2canvas(frontElement, { backgroundColor: "#ffffff", scale: captureScale, useCORS: true });
  const frontBlob = await (await fetch(frontCanvas.toDataURL("image/png"))).blob();
  const pdfDoc = await PDFDocument.create();
  const pngImage = await pdfDoc.embedPng(await frontBlob.arrayBuffer());
  const { width, height } = pngImage.scale(1);
  pdfDoc.addPage([width, height]).drawImage(pngImage, { x: 0, y: 0, width, height });
  if (verseElement) {
    const verseCanvas = await html2canvas(verseElement, { backgroundColor: "#ffffff", scale: captureScale, useCORS: true });
    const verseBlob = await (await fetch(verseCanvas.toDataURL("image/png"))).blob();
    const verseImage = await pdfDoc.embedPng(await verseBlob.arrayBuffer());
    pdfDoc.addPage([width, height]).drawImage(verseImage, { x: 0, y: 0, width, height });
  }
  const pdfBytes = await pdfDoc.save();
  const buf = new ArrayBuffer(pdfBytes.byteLength);
  new Uint8Array(buf).set(pdfBytes);
  return new Blob([buf], { type: "application/pdf" });
}
