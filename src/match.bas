   10 MODE 7
   20 HIMEM=&5C00
   30 PROCfixture(0)
   40 PROCmatch(H$,H%,V$,V%)
   50 *FX15,1
   60 REPEAT UNTIL GET=32
   70 CLS:PROCscore(5)
   80 FOR F%=1 TO 10
   90 PROCfixture(F%)
  100 PROCkickoff
  110 FOR M%=1 TO 90
  120 IF FNscored(H%) A%=A%+1
  130 IF FNscored(V%) B%=B%+1
  140 NEXT
  150 PROCscore(F%+(F%<6))
  160 NEXT
  170 END
  180 DEF PROCmatch(H$,H%,V$,V%)
  190 CLS
  200 PROCkickoff
  210 R%=4
  220 PROCscore(2)
  230 FOR M%=1 TO 90
  240 T%=TIME
  250 PRINT TAB(0,0);"MINUTE ";M%
  260 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  270 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  280 REPEAT UNTIL TIME>=T%+50
  290 NEXT
  300 PRINT TAB(0,0);"FULL TIME"
  310 ENDPROC
  320 DEF PROCkickoff
  330 A%=0:B%=0:K%=30*(H%+V%)
  340 ENDPROC
  350 DEF FNscored(N%)=RND(K%)<=N%
  360 DEF PROCgoal(C$)
  370 PRINT TAB(0,R%);M%;" ";C$
  380 R%=R%+1
  390 PROCscore(2)
  400 ENDPROC
  410 DEF PROCscore(Y%)
  420 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  430 ENDPROC
  440 DEF PROCfixture(F%)
  450 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  460 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  470 ENDPROC
  480 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  490 DEF FNname
  500 LOCAL I%,N$
  510 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  520 =N$
