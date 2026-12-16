   10 MODE 7
   20 HIMEM=&5C00
   30 PRINT "PRESS SPACE TO KICK OFF"
   40 *FX15,1
   50 REPEAT UNTIL GET=32
   60 S%=RND(-TIME)
   70 PROCfixture(0)
   80 PROCmatch(H$,H%,V$,V%)
   90 *FX15,1
  100 REPEAT UNTIL GET=32
  110 CLS:PROCscore(5)
  120 FOR F%=1 TO 10
  130 PROCfixture(F%)
  140 PROCkickoff
  150 FOR M%=1 TO 90
  160 IF FNscored(H%) A%=A%+1
  170 IF FNscored(V%) B%=B%+1
  180 NEXT
  190 PROCscore(F%+(F%<6))
  200 NEXT
  210 END
  220 DEF PROCmatch(H$,H%,V$,V%)
  230 CLS
  240 PROCkickoff
  250 R%=4
  260 PROCscore(2)
  270 FOR M%=1 TO 90
  280 T%=TIME
  290 PRINT TAB(0,0);"MINUTE ";M%
  300 IF FNscored(H%) A%=A%+1:PROCgoal(H$)
  310 IF FNscored(V%) B%=B%+1:PROCgoal(V$)
  320 REPEAT UNTIL TIME>=T%+50
  330 NEXT
  340 PRINT TAB(0,0);"FULL TIME"
  350 ENDPROC
  360 DEF PROCkickoff
  370 A%=0:B%=0:K%=30*(H%+V%)
  380 ENDPROC
  390 DEF FNscored(N%)=RND(K%)<=N%
  400 DEF PROCgoal(C$)
  410 PRINT TAB(0,R%);M%;" ";C$
  420 R%=R%+1
  430 PROCscore(2)
  440 ENDPROC
  450 DEF PROCscore(Y%)
  460 PRINT TAB(0,Y%);H$;" ";A%;" ";V$;" ";B%
  470 ENDPROC
  480 DEF PROCfixture(F%)
  490 P%=FNclub(F%*2):H$=FNname:H%=P%?12
  500 P%=FNclub(F%*2+1):V$=FNname:V%=P%?12
  510 ENDPROC
  520 DEF FNclub(I%)=HIMEM+13*I%?(HIMEM+286)
  530 DEF FNname
  540 LOCAL I%,N$
  550 FOR I%=0 TO 11:N$=N$+CHR$(P%?I%):NEXT
  560 =N$
