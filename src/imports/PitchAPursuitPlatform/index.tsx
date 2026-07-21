function Container3() {
  return <div className="bg-[#060606] h-[24px] relative shrink-0 w-[8px]" data-name="Container" />;
}

function Container4() {
  return <div className="bg-[#fdc010] h-[24px] relative shrink-0 w-[8px]" data-name="Container" />;
}

function Container5() {
  return <div className="bg-[#4cc157] h-[24px] relative shrink-0 w-[8px]" data-name="Container" />;
}

function Container6() {
  return <div className="bg-[#f53131] h-[24px] relative shrink-0 w-[8px]" data-name="Container" />;
}

function Container7() {
  return <div className="bg-[#00aeee] h-[24px] relative shrink-0 w-[8px]" data-name="Container" />;
}

function Container2() {
  return (
    <div className="relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start relative size-full">
        <Container3 />
        <Container4 />
        <Container5 />
        <Container6 />
        <Container7 />
      </div>
    </div>
  );
}

function Text() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[28px] not-italic relative shrink-0 text-[#060606] text-[20px] tracking-[-0.4px] whitespace-nowrap">PITCH</p>
      </div>
    </div>
  );
}

function Text1() {
  return (
    <div className="h-[17px] relative shrink-0 w-[152px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pl-[8px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">Pursuit Platform</p>
      </div>
    </div>
  );
}

function Container1() {
  return (
    <div className="relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[12px] items-center relative size-full">
        <Container2 />
        <Text />
        <Text1 />
      </div>
    </div>
  );
}

function Link() {
  return (
    <div className="relative shrink-0" data-name="Link">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.55)] tracking-[2.016px] uppercase whitespace-nowrap">The flow</p>
      </div>
    </div>
  );
}

function Link1() {
  return (
    <div className="relative shrink-0" data-name="Link">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.55)] tracking-[2.016px] uppercase whitespace-nowrap">Memorable moments</p>
      </div>
    </div>
  );
}

function Link2() {
  return (
    <div className="relative shrink-0" data-name="Link">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.55)] tracking-[2.016px] uppercase whitespace-nowrap">AI Strategist</p>
      </div>
    </div>
  );
}

function Navigation() {
  return (
    <div className="relative shrink-0" data-name="Navigation">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[32px] items-center relative size-full">
        <Link />
        <Link1 />
        <Link2 />
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="relative shrink-0 w-full" data-name="Header">
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between px-[40px] py-[24px] relative size-full">
          <Container1 />
          <Navigation />
        </div>
      </div>
    </div>
  );
}

function Paragraph() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.45)] tracking-[2.016px] uppercase whitespace-nowrap">Internal · Pursuit Platform · v3.0</p>
      </div>
    </div>
  );
}

function Heading() {
  return (
    <div className="h-[324px] relative shrink-0 w-[920px]" data-name="Heading 1">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[24px] relative size-full">
        <div className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[0] not-italic relative shrink-0 text-[#060606] text-[176px] tracking-[-5.28px] uppercase whitespace-nowrap">
          <p className="leading-[149.6px] mb-0">Create</p>
          <p className="leading-[149.6px] text-[#fdc010]">belief.</p>
        </div>
      </div>
    </div>
  );
}

function ParagraphMargin() {
  return (
    <div className="relative shrink-0" data-name="Paragraph:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[40px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[39px] not-italic relative shrink-0 text-[24px] text-[rgba(6,6,6,0.75)] w-[672px]">A pursuit platform for sales teams. Qualify the right deals, shape sharper stories, pressure test them against an AI Red Team, and walk into every room with conviction.</p>
      </div>
    </div>
  );
}

function Link3() {
  return (
    <div className="bg-[#060606] h-full relative rounded-[16777200px] shrink-0" data-name="Link">
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center px-[32px] py-[16px] relative size-full">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-white whitespace-nowrap">Open the platform →</p>
        </div>
      </div>
    </div>
  );
}

function Link4() {
  return (
    <div className="h-full relative rounded-[16777200px] shrink-0" data-name="Link">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.15)] border-solid inset-0 pointer-events-none rounded-[16777200px]" />
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center px-[33px] py-[17px] relative size-full">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">See memorable moments</p>
        </div>
      </div>
    </div>
  );
}

function Container10() {
  return (
    <div className="h-[98px] relative shrink-0 w-[920px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex gap-[16px] items-start pt-[40px] relative size-full">
        <Link3 />
        <Link4 />
      </div>
    </div>
  );
}

function Container9() {
  return (
    <div className="absolute content-stretch flex flex-col h-[594.992px] items-start left-0 top-0 w-[920px]" data-name="Container">
      <Paragraph />
      <Heading />
      <ParagraphMargin />
      <Container10 />
    </div>
  );
}

function Text2() {
  return <div className="absolute bg-[rgba(253,192,16,0.4)] left-[1090.41px] opacity-15 rounded-[19292942px] size-[331.186px] top-[285.4px]" data-name="Text" />;
}

function Text3() {
  return (
    <div className="h-[80px] relative shrink-0 w-[212px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[8px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[72px] not-italic relative shrink-0 text-[#060606] text-[72px] text-center tracking-[-1.44px] whitespace-nowrap">+42%</p>
      </div>
    </div>
  );
}

function TextMargin() {
  return (
    <div className="relative shrink-0" data-name="Text:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.7)] text-center tracking-[2.016px] uppercase whitespace-nowrap">Across 412 pursuits</p>
      </div>
    </div>
  );
}

function Container12() {
  return (
    <div className="relative shrink-0" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.7)] text-center tracking-[2.016px] uppercase whitespace-nowrap">Avg. win-rate lift</p>
        <Text3 />
        <TextMargin />
      </div>
    </div>
  );
}

function Container11() {
  return (
    <div className="absolute bg-[#fdc010] content-stretch flex items-center justify-center left-[1112px] px-[24px] rounded-[16777200px] size-[288px] top-[306.99px]" data-name="Container">
      <Container12 />
    </div>
  );
}

function Container8() {
  return (
    <div className="h-[594.992px] max-w-[1400px] relative shrink-0 w-[1400px]" data-name="Container">
      <Container9 />
      <Text2 />
      <Container11 />
    </div>
  );
}

function ContainerMargin() {
  return (
    <div className="relative shrink-0 w-[1920px]" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pb-[112px] pt-[64px] px-[40px] relative size-full">
        <Container8 />
      </div>
    </div>
  );
}

function Text4() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1611px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Qualify ruthlessly</p>
      </div>
    </div>
  );
}

function Text5() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1351px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Shape the story</p>
      </div>
    </div>
  );
}

function Text6() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1567px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Make it memorable</p>
      </div>
    </div>
  );
}

function Text7() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1198px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Pressure test</p>
      </div>
    </div>
  );
}

function Text8() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1978px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Walk in with conviction</p>
      </div>
    </div>
  );
}

function Text9() {
  return (
    <div className="h-[109px] relative shrink-0 w-[341px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Win</p>
      </div>
    </div>
  );
}

function Text10() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1611px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Qualify ruthlessly</p>
      </div>
    </div>
  );
}

function Text11() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1351px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Shape the story</p>
      </div>
    </div>
  );
}

function Text12() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1567px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Make it memorable</p>
      </div>
    </div>
  );
}

function Text13() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1198px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Pressure test</p>
      </div>
    </div>
  );
}

function Text14() {
  return (
    <div className="h-[109px] relative shrink-0 w-[1978px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Walk in with conviction</p>
      </div>
    </div>
  );
}

function Text15() {
  return (
    <div className="h-[109px] relative shrink-0 w-[341px]" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pr-[64px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[108.8px] not-italic relative shrink-0 text-[128px] text-[rgba(6,6,6,0.15)] tracking-[-3.84px] uppercase whitespace-nowrap">Win</p>
      </div>
    </div>
  );
}

function Container13() {
  return (
    <div className="absolute content-stretch flex h-[109px] items-start left-[-371.5px] top-0 w-[1920px]" data-name="Container">
      <Text4 />
      <Text5 />
      <Text6 />
      <Text7 />
      <Text8 />
      <Text9 />
      <Text10 />
      <Text11 />
      <Text12 />
      <Text13 />
      <Text14 />
      <Text15 />
    </div>
  );
}

function ContainerTransform() {
  return (
    <div className="h-[109px] relative shrink-0 w-full" data-name="Container:transform">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Container13 />
      </div>
    </div>
  );
}

function Section() {
  return (
    <div className="bg-[#fdc010] h-[190.797px] relative shrink-0 w-full" data-name="Section">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start overflow-clip py-[41px] relative rounded-[inherit] size-full">
        <ContainerTransform />
      </div>
      <div aria-hidden className="absolute border-[rgba(6,6,6,0.1)] border-b border-solid border-t inset-0 pointer-events-none" />
    </div>
  );
}

function Paragraph1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(255,255,255,0.45)] tracking-[2.016px] uppercase whitespace-nowrap">The flow</p>
      </div>
    </div>
  );
}

function Heading1() {
  return (
    <div className="max-w-[896px] relative shrink-0 w-[896px]" data-name="Heading 2">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start max-w-[inherit] pt-[24px] relative size-full">
        <div className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[0] not-italic relative shrink-0 text-[72px] text-white tracking-[-2.16px] uppercase w-[896px]">
          <p className="leading-[72px] mb-0">Six stages.</p>
          <p className="leading-[72px]">One pursuit at a time.</p>
        </div>
      </div>
    </div>
  );
}

function Container17() {
  return <div className="bg-[#fdc010] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin3() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container17 />
      </div>
    </div>
  );
}

function Container18() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">01</p>
      </div>
    </div>
  );
}

function Heading2() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Qualify</p>
      </div>
    </div>
  );
}

function Paragraph2() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">To pitch, or not to pitch.</p>
      </div>
    </div>
  );
}

function Paragraph3() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Score the opportunity before you spend a week on it.</p>
      </div>
    </div>
  );
}

function Container16() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-0 p-[40px] top-0 w-[466px]" data-name="Container">
      <ContainerMargin3 />
      <Container18 />
      <Heading2 />
      <Paragraph2 />
      <Paragraph3 />
    </div>
  );
}

function Container20() {
  return <div className="bg-[#4cc157] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin4() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container20 />
      </div>
    </div>
  );
}

function Container21() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">02</p>
      </div>
    </div>
  );
}

function Heading3() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Shape</p>
      </div>
    </div>
  );
}

function Paragraph4() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">Build the story.</p>
      </div>
    </div>
  );
}

function Paragraph5() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Turn raw discovery into an executive-grade narrative.</p>
      </div>
    </div>
  );
}

function Container19() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-[467px] p-[40px] top-0 w-[466px]" data-name="Container">
      <ContainerMargin4 />
      <Container21 />
      <Heading3 />
      <Paragraph4 />
      <Paragraph5 />
    </div>
  );
}

function Container23() {
  return <div className="bg-[#f53131] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin5() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container23 />
      </div>
    </div>
  );
}

function Container24() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">03</p>
      </div>
    </div>
  );
}

function Heading4() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Design</p>
      </div>
    </div>
  );
}

function Paragraph6() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">Make it memorable.</p>
      </div>
    </div>
  );
}

function Paragraph7() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Engineer the moments the room will still talk about on Monday.</p>
      </div>
    </div>
  );
}

function Container22() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-[934px] p-[40px] top-0 w-[466px]" data-name="Container">
      <ContainerMargin5 />
      <Container24 />
      <Heading4 />
      <Paragraph6 />
      <Paragraph7 />
    </div>
  );
}

function Container26() {
  return <div className="bg-[#00aeee] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin6() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container26 />
      </div>
    </div>
  );
}

function Container27() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">04</p>
      </div>
    </div>
  );
}

function Heading5() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Challenge</p>
      </div>
    </div>
  );
}

function Paragraph8() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">Pressure test.</p>
      </div>
    </div>
  );
}

function Paragraph9() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Put your pitch in front of an AI Red Team before the buyer does.</p>
      </div>
    </div>
  );
}

function Container25() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-0 p-[40px] top-[289px] w-[466px]" data-name="Container">
      <ContainerMargin6 />
      <Container27 />
      <Heading5 />
      <Paragraph8 />
      <Paragraph9 />
    </div>
  );
}

function Container29() {
  return <div className="bg-[#060606] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin7() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container29 />
      </div>
    </div>
  );
}

function Container30() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">05</p>
      </div>
    </div>
  );
}

function Heading6() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Deliver</p>
      </div>
    </div>
  );
}

function Paragraph10() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">Walk in with conviction.</p>
      </div>
    </div>
  );
}

function Paragraph11() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Rehearse, time, and tune the delivery until the room leans in.</p>
      </div>
    </div>
  );
}

function Container28() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-[467px] p-[40px] top-[289px] w-[466px]" data-name="Container">
      <ContainerMargin7 />
      <Container30 />
      <Heading6 />
      <Paragraph10 />
      <Paragraph11 />
    </div>
  );
}

function Container32() {
  return <div className="bg-[#fdc010] h-[4px] relative shrink-0 w-[40px]" data-name="Container" />;
}

function ContainerMargin8() {
  return (
    <div className="relative shrink-0" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pb-[32px] relative size-full">
        <Container32 />
      </div>
    </div>
  );
}

function Container33() {
  return (
    <div className="h-[24px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <p className="[word-break:break-word] absolute font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] left-0 not-italic text-[11.2px] text-[rgba(255,255,255,0.45)] top-[3.5px] tracking-[2.016px] uppercase whitespace-nowrap">06</p>
      </div>
    </div>
  );
}

function Heading7() {
  return (
    <div className="h-[48px] relative shrink-0 w-[386px]" data-name="Heading 3">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[30px] text-white tracking-[-0.9px] uppercase whitespace-nowrap">Learn</p>
      </div>
    </div>
  );
}

function Paragraph12() {
  return (
    <div className="h-[32px] relative shrink-0 w-[386px]" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[12px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[20px] not-italic relative shrink-0 text-[14px] text-[rgba(255,255,255,0.6)] whitespace-nowrap">Steal from every win and loss.</p>
      </div>
    </div>
  );
}

function Paragraph13() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[16px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[26px] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.75)] w-[386px]">Field notes, win stories and pitch intelligence from the team.</p>
      </div>
    </div>
  );
}

function Container31() {
  return (
    <div className="absolute bg-[#060606] content-stretch flex flex-col h-[288px] items-start left-[934px] p-[40px] top-[289px] w-[466px]" data-name="Container">
      <ContainerMargin8 />
      <Container33 />
      <Heading7 />
      <Paragraph12 />
      <Paragraph13 />
    </div>
  );
}

function Container15() {
  return (
    <div className="bg-[rgba(255,255,255,0.1)] h-[577px] relative shrink-0 w-full" data-name="Container">
      <Container16 />
      <Container19 />
      <Container22 />
      <Container25 />
      <Container28 />
      <Container31 />
    </div>
  );
}

function ContainerMargin2() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[64px] relative size-full">
        <Container15 />
      </div>
    </div>
  );
}

function Container14() {
  return (
    <div className="content-stretch flex flex-col items-start max-w-[1400px] relative shrink-0 w-[1400px]" data-name="Container">
      <Paragraph1 />
      <Heading1 />
      <ContainerMargin2 />
    </div>
  );
}

function ContainerMargin1() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center relative size-full">
        <Container14 />
      </div>
    </div>
  );
}

function Section1() {
  return (
    <div className="bg-[#060606] relative shrink-0 w-full" data-name="Section">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start px-[40px] py-[112px] relative size-full">
        <ContainerMargin1 />
      </div>
    </div>
  );
}

function Paragraph14() {
  return (
    <div className="relative shrink-0 w-full" data-name="Paragraph">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.45)] tracking-[2.016px] uppercase whitespace-nowrap">AI Strategist</p>
      </div>
    </div>
  );
}

function Heading8() {
  return (
    <div className="relative shrink-0 w-full" data-name="Heading 2">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[24px] relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[0] not-italic relative shrink-0 text-[#060606] text-[72px] tracking-[-2.16px] uppercase w-[800px]">
          <span className="leading-[72px]">{`Not a chatbot. `}</span>
          <span className="leading-[72px] text-[#00aeee]">A sparring partner.</span>
        </p>
      </div>
    </div>
  );
}

function ParagraphMargin1() {
  return (
    <div className="relative shrink-0" data-name="Paragraph:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start pt-[32px] relative size-full">
        <p className="[word-break:break-word] font-['Inter:Regular',sans-serif] font-normal leading-[32.5px] not-italic relative shrink-0 text-[20px] text-[rgba(6,6,6,0.75)] w-[672px]">{`It won't summarise your slides. It will challenge your thinking, simulate your audience, find weaknesses in your story, and pressure test the close until it holds.`}</p>
      </div>
    </div>
  );
}

function Container35() {
  return (
    <div className="absolute content-stretch flex flex-col h-[386.305px] items-start left-0 top-[10.84px] w-[800px]" data-name="Container">
      <Paragraph14 />
      <Heading8 />
      <ParagraphMargin1 />
    </div>
  );
}

function Text16() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Challenge my thinking</p>
      </div>
    </div>
  );
}

function Text17() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container37() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text16 />
          <Text17 />
        </div>
      </div>
    </div>
  );
}

function Text18() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Improve my opening</p>
      </div>
    </div>
  );
}

function Text19() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container38() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text18 />
          <Text19 />
        </div>
      </div>
    </div>
  );
}

function ContainerMargin10() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[12px] relative size-full">
        <Container38 />
      </div>
    </div>
  );
}

function Text20() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Create tension</p>
      </div>
    </div>
  );
}

function Text21() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container39() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text20 />
          <Text21 />
        </div>
      </div>
    </div>
  );
}

function ContainerMargin11() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[12px] relative size-full">
        <Container39 />
      </div>
    </div>
  );
}

function Text22() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Pressure test my story</p>
      </div>
    </div>
  );
}

function Text23() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container40() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text22 />
          <Text23 />
        </div>
      </div>
    </div>
  );
}

function ContainerMargin12() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[12px] relative size-full">
        <Container40 />
      </div>
    </div>
  );
}

function Text24() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Simulate my audience</p>
      </div>
    </div>
  );
}

function Text25() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container41() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text24 />
          <Text25 />
        </div>
      </div>
    </div>
  );
}

function ContainerMargin13() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[12px] relative size-full">
        <Container41 />
      </div>
    </div>
  );
}

function Text26() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Medium',sans-serif] font-medium leading-[24px] not-italic relative shrink-0 text-[#060606] text-[16px] whitespace-nowrap">Find weaknesses</p>
      </div>
    </div>
  );
}

function Text27() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <p className="[word-break:break-word] font-['Inter:Bold',sans-serif] font-bold leading-[16.8px] not-italic relative shrink-0 text-[11.2px] text-[rgba(6,6,6,0.4)] tracking-[2.016px] uppercase whitespace-nowrap">→</p>
      </div>
    </div>
  );
}

function Container42() {
  return (
    <div className="relative rounded-[16px] shrink-0 w-full" data-name="Container">
      <div aria-hidden className="absolute border border-[rgba(6,6,6,0.1)] border-solid inset-0 pointer-events-none rounded-[16px]" />
      <div className="flex flex-row items-center size-full">
        <div className="content-stretch flex items-center justify-between px-[25px] py-[17px] relative size-full">
          <Text26 />
          <Text27 />
        </div>
      </div>
    </div>
  );
}

function ContainerMargin14() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center pt-[12px] relative size-full">
        <Container42 />
      </div>
    </div>
  );
}

function Container36() {
  return (
    <div className="absolute content-stretch flex flex-col h-[408px] items-start left-[840px] top-0 w-[560px]" data-name="Container">
      <Container37 />
      <ContainerMargin10 />
      <ContainerMargin11 />
      <ContainerMargin12 />
      <ContainerMargin13 />
      <ContainerMargin14 />
    </div>
  );
}

function Container34() {
  return (
    <div className="h-[408px] max-w-[1400px] relative shrink-0 w-[1400px]" data-name="Container">
      <Container35 />
      <Container36 />
    </div>
  );
}

function ContainerMargin9() {
  return (
    <div className="relative shrink-0 w-[1920px]" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center px-[40px] py-[112px] relative size-full">
        <Container34 />
      </div>
    </div>
  );
}

function Text28() {
  return (
    <div className="relative shrink-0" data-name="Text">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center relative size-full">
        <p className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[36px] not-italic relative shrink-0 text-[#060606] text-[30px] text-center tracking-[-0.6px] whitespace-nowrap">Ready?</p>
      </div>
    </div>
  );
}

function Container45() {
  return (
    <div className="absolute bg-[#fdc010] content-stretch flex items-center justify-center left-[320px] px-[24px] rounded-[16777200px] size-[128px] top-0" data-name="Container">
      <Text28 />
    </div>
  );
}

function Container44() {
  return (
    <div className="h-[168px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid relative size-full">
        <Container45 />
      </div>
    </div>
  );
}

function Heading9() {
  return (
    <div className="relative shrink-0 w-full" data-name="Heading 2">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center relative size-full">
        <div className="[word-break:break-word] font-['Archivo_Black:Regular',sans-serif] leading-[0] not-italic relative shrink-0 text-[#060606] text-[72px] text-center tracking-[-2.16px] uppercase whitespace-nowrap">
          <p className="leading-[72px] mb-0">Stop training.</p>
          <p className="leading-[72px]">Start winning.</p>
        </div>
      </div>
    </div>
  );
}

function Link5() {
  return (
    <div className="bg-[#060606] h-full relative rounded-[16777200px] shrink-0" data-name="Link">
      <div className="flex flex-row items-center size-full">
        <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-center px-[32px] py-[16px] relative size-full">
          <p className="[word-break:break-word] font-['Inter:Semi_Bold',sans-serif] font-semibold leading-[24px] not-italic relative shrink-0 text-[16px] text-center text-white whitespace-nowrap">Enter the platform →</p>
        </div>
      </div>
    </div>
  );
}

function Container46() {
  return (
    <div className="h-[96px] relative shrink-0 w-[768px]" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex items-start justify-center pt-[40px] relative size-full">
        <Link5 />
      </div>
    </div>
  );
}

function Container43() {
  return (
    <div className="content-stretch flex flex-col items-start max-w-[768px] relative shrink-0 w-[768px]" data-name="Container">
      <Container44 />
      <Heading9 />
      <Container46 />
    </div>
  );
}

function ContainerMargin15() {
  return (
    <div className="relative shrink-0 w-full" data-name="Container:margin">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-center relative size-full">
        <Container43 />
      </div>
    </div>
  );
}

function Section2() {
  return (
    <div className="bg-[#f7f5f1] relative shrink-0 w-full" data-name="Section">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start px-[40px] py-[112px] relative size-full">
        <ContainerMargin15 />
      </div>
    </div>
  );
}

function Container() {
  return (
    <div className="bg-white min-h-[813px] relative shrink-0 w-full" data-name="Container">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start min-h-[inherit] relative size-full">
        <Header />
        <ContainerMargin />
        <Section />
        <Section1 />
        <ContainerMargin9 />
        <Section2 />
      </div>
    </div>
  );
}

function Body() {
  return (
    <div className="bg-white relative shrink-0 w-full" data-name="Body">
      <div className="bg-clip-padding border-0 border-[transparent] border-solid content-stretch flex flex-col items-start relative size-full">
        <Container />
      </div>
    </div>
  );
}

export default function PitchAPursuitPlatform() {
  return (
    <div className="bg-white content-stretch flex flex-col items-start relative size-full" data-name="Pitch — A Pursuit Platform">
      <Body />
    </div>
  );
}